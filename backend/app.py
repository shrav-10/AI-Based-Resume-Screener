import os
import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

from database import get_db
from auth import token_required, hash_password, verify_password, generate_token
from parser import parse_resume
from analyzer import evaluate_resume

app = Flask(__name__)
# Enable CORS for frontend integration
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Simple utility to serialize db documents with _id
def serialize_doc(doc):
    if not doc:
        return None
    serialized = doc.copy()
    if '_id' in serialized:
        serialized['id'] = str(serialized['_id'])
        del serialized['_id']
    return serialized

def serialize_docs(docs):
    return [serialize_doc(doc) for doc in docs]


def get_query_id(db, id_str):
    if type(db).__name__ != 'LocalJSONDatabase':
        from bson.objectid import ObjectId
        try:
            return ObjectId(id_str)
        except Exception:
            pass
    return id_str


# --- AUTH ENDPOINTS ---

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json or {}
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'recruiter') # recruiter or candidate

    if not username or not password:
        return jsonify({'message': 'Username and password are required!'}), 400

    db = get_db()
    existing_user = db.users.find_one({'username': username})
    if existing_user:
        return jsonify({'message': 'Username is already taken!'}), 400

    hashed = hash_password(password)
    user_doc = {
        'username': username,
        'password': hashed,
        'role': role,
        'created_at': datetime.datetime.utcnow().isoformat()
    }
    result = db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token = generate_token(user_id, username, role)
    return jsonify({
        'message': 'User registered successfully!',
        'token': token,
        'user': {'id': user_id, 'username': username, 'role': role}
    }), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json or {}
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'message': 'Username and password are required!'}), 400

    db = get_db()
    user = db.users.find_one({'username': username})
    if not user or not verify_password(user['password'], password):
        return jsonify({'message': 'Invalid username or password!'}), 401

    user_id = str(user['_id'])
    role = user.get('role', 'recruiter')
    token = generate_token(user_id, username, role)
    
    return jsonify({
        'message': 'Login successful!',
        'token': token,
        'user': {'id': user_id, 'username': username, 'role': role}
    }), 200


# --- JOB ENDPOINTS (RECRUITER) ---

@app.route('/api/jobs', methods=['POST'])
@token_required
def create_job(current_user):
    if current_user['role'] != 'recruiter':
        return jsonify({'message': 'Access denied: Recruiters only!'}), 403

    data = request.json or {}
    title = data.get('title')
    department = data.get('department', 'Engineering')
    description = data.get('description')

    if not title or not description:
        return jsonify({'message': 'Job Title and Description are required!'}), 400

    job_doc = {
        'title': title,
        'department': department,
        'description': description,
        'recruiter_id': current_user['id'],
        'created_at': datetime.datetime.utcnow().isoformat()
    }
    
    db = get_db()
    result = db.jobs.insert_one(job_doc)
    job_id = str(result.inserted_id)
    
    return jsonify({
        'message': 'Job opening created successfully!',
        'job': serialize_doc({**job_doc, '_id': job_id})
    }), 201


@app.route('/api/jobs', methods=['GET'])
@token_required
def get_jobs(current_user):
    db = get_db()
    # If Recruiter, get their jobs. If Candidate, list all available jobs to apply.
    if current_user['role'] == 'recruiter':
        jobs = db.jobs.find({'recruiter_id': current_user['id']})
    else:
        jobs = db.jobs.find()
    
    # Sort newest first
    jobs_sorted = sorted(jobs, key=lambda x: x.get('created_at', ''), reverse=True)
    return jsonify(serialize_docs(jobs_sorted)), 200


@app.route('/api/jobs/<job_id>', methods=['GET'])
@token_required
def get_job_detail(current_user, job_id):
    db = get_db()
    job = db.jobs.find_one({'_id': get_query_id(db, job_id)})
    if not job:
        return jsonify({'message': 'Job opening not found!'}), 404
    return jsonify(serialize_doc(job)), 200


# --- SCREENING & CANDIDATES ENDPOINTS ---

@app.route('/api/jobs/<job_id>/screen', methods=['POST'])
@token_required
def screen_resumes(current_user, job_id):
    if current_user['role'] != 'recruiter':
        return jsonify({'message': 'Access denied: Recruiters only!'}), 403

    db = get_db()
    job = db.jobs.find_one({'_id': get_query_id(db, job_id)})
    if not job:
        return jsonify({'message': 'Job opening not found!'}), 404

    # Verify files
    if 'resumes' not in request.files:
        return jsonify({'message': 'No resumes uploaded! Expecting multi-file field name: "resumes"'}), 400

    files = request.files.getlist('resumes')
    if not files or files[0].filename == '':
        return jsonify({'message': 'Empty file upload list!'}), 400

    screened_results = []
    errors = []

    for file in files:
        filename = file.filename
        try:
            # Read file bytes in-memory
            file_bytes = file.read()
            
            # Extract plain text
            text = parse_resume(file_bytes, filename)
            
            if text.startswith("[Error"):
                errors.append({'filename': filename, 'error': text})
                continue

            # Run resume evaluations
            analysis = evaluate_resume(text, job['description'])
            
            # Save candidate summary to DB
            candidate_name = os.path.splitext(filename)[0].replace("_", " ").replace("-", " ").title()
            
            candidate_doc = {
                'name': candidate_name,
                'filename': filename,
                'job_id': job_id,
                'resume_text': text,
                'ats_score': analysis['ats_score'],
                'cosine_similarity': analysis['cosine_similarity'],
                'skill_match_rate': analysis['skill_match_rate'],
                'gap_analysis': analysis['gap_analysis'],
                'structure': analysis['structure'],
                'recommendations': analysis['recommendations'],
                'interview_questions': analysis['interview_questions'],
                'status': 'Applied',  # Applied, Shortlisted, Rejected, Under Review
                'created_at': datetime.datetime.utcnow().isoformat()
            }
            
            result = db.candidates.insert_one(candidate_doc)
            candidate_doc_id = str(result.inserted_id)
            
            screened_results.append({
                'id': candidate_doc_id,
                'name': candidate_name,
                'filename': filename,
                'ats_score': analysis['ats_score']
            })
            
        except Exception as e:
            errors.append({'filename': filename, 'error': str(e)})

    return jsonify({
        'message': f'Screening complete! Processed {len(screened_results)} successfully with {len(errors)} errors.',
        'results': screened_results,
        'errors': errors
    }), 200


@app.route('/api/jobs/<job_id>/candidates', methods=['GET'])
@token_required
def get_candidates(current_user, job_id):
    db = get_db()
    candidates = db.candidates.find({'job_id': job_id})
    # Sort candidates by ATS score descending
    candidates_sorted = sorted(candidates, key=lambda x: x.get('ats_score', 0), reverse=True)
    return jsonify(serialize_docs(candidates_sorted)), 200


@app.route('/api/candidates/<candidate_id>', methods=['GET'])
@token_required
def get_candidate_detail(current_user, candidate_id):
    db = get_db()
    candidate = db.candidates.find_one({'_id': get_query_id(db, candidate_id)})
    if not candidate:
        return jsonify({'message': 'Candidate profile not found!'}), 404
        
    return jsonify(serialize_doc(candidate)), 200


@app.route('/api/candidates/<candidate_id>/status', methods=['PATCH'])
@token_required
def update_candidate_status(current_user, candidate_id):
    if current_user['role'] != 'recruiter':
        return jsonify({'message': 'Access denied: Recruiters only!'}), 403

    data = request.json or {}
    new_status = data.get('status')
    if not new_status:
        return jsonify({'message': 'Status parameter is required!'}), 400

    db = get_db()
    result = db.candidates.update_one({'_id': get_query_id(db, candidate_id)}, {'$set': {'status': new_status}})
    
    if result.matched_count == 0:
        return jsonify({'message': 'Candidate not found!'}), 404
        
    return jsonify({'message': 'Candidate status updated successfully!', 'status': new_status}), 200


# --- PUBLIC / SANDBOX ENDPOINT ---

@app.route('/api/public/analyze', methods=['POST'])
def public_analyze():
    """
    Public Candidate Sandbox Endpoint.
    Accepts resume upload and JD text. Calculates ATS score and returns immediately.
    No JWT required, no DB writes (100% privacy).
    """
    # Verify inputs
    if 'resume' not in request.files:
        return jsonify({'message': 'Resume file is required! Field: "resume"'}), 400
        
    file = request.files['resume']
    jd_text = request.form.get('job_description', '')
    
    if file.filename == '':
        return jsonify({'message': 'Resume file is empty!'}), 400
        
    if not jd_text or len(jd_text.strip()) < 10:
        return jsonify({'message': 'A valid Job Description is required!'}), 400

    try:
        file_bytes = file.read()
        text = parse_resume(file_bytes, file.filename)
        
        if text.startswith("[Error"):
            return jsonify({'message': f'Failed to parse file: {text}'}), 400

        # Execute evaluation pipeline
        analysis = evaluate_resume(text, jd_text)
        
        return jsonify({
            'filename': file.filename,
            'analysis': analysis
        }), 200
        
    except Exception as e:
        return jsonify({'message': f'Server error processing evaluation: {str(e)}'}), 500


# --- SYSTEM HEALTH ENDPOINT ---

@app.route('/api/health', methods=['GET'])
def health():
    db = get_db()
    db_type = "Local JSON Document DB" if hasattr(db, 'data_dir') else "MongoDB"
    return jsonify({
        'status': 'healthy',
        'database': db_type,
        'timestamp': datetime.datetime.utcnow().isoformat()
    }), 200


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True, use_reloader=False)
