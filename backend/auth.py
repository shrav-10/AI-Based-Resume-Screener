import os
import datetime
from functools import wraps
import jwt
from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db

SECRET_KEY = os.environ.get("JWT_SECRET", "super_secret_ai_resume_screener_key_2026")

def hash_password(password):
    """Securely hash a password using PBKDF2."""
    return generate_password_hash(password, method='pbkdf2:sha256')

def verify_password(hashed_password, password):
    """Verify standard text password against hash."""
    return check_password_hash(hashed_password, password)

def generate_token(user_id, username, role):
    """Generate a JWT token valid for 24 hours."""
    payload = {
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1),
        'iat': datetime.datetime.utcnow(),
        'sub': user_id,
        'username': username,
        'role': role
    }
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')

def decode_token(token):
    """Decode a JWT token, returning its payload or raising exceptions."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return {'error': 'Token has expired'}
    except jwt.InvalidTokenError:
        return {'error': 'Invalid token'}

def token_required(f):
    """Flask decorator to guard routes requiring valid JWT."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Check Authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Authorization token is missing!'}), 401

        payload = decode_token(token)
        if 'error' in payload:
            return jsonify({'message': payload['error']}), 401

        db = get_db()
        user_query_id = payload['sub']
        
        print(f"DEBUG - Database: {type(db)}")
        print(f"DEBUG - Payload Sub ID: '{user_query_id}' (Type: {type(user_query_id)})")
        
        if type(db).__name__ != 'LocalJSONDatabase':
            from bson.objectid import ObjectId
            try:
                user_query_id = ObjectId(user_query_id)
                print(f"DEBUG - Converted to ObjectId: {user_query_id} (Type: {type(user_query_id)})")
            except Exception as e:
                print(f"DEBUG - ObjectId Conversion Error: {e}")
                pass
        
        try:
            all_users = list(db.users.find())
            print(f"DEBUG - All users in database: {[{'username': u.get('username'), '_id': u.get('_id'), 'type': type(u.get('_id'))} for u in all_users]}")
        except Exception as e:
            print(f"DEBUG - Failed to query users list: {e}")
            
        current_user = db.users.find_one({'_id': user_query_id})
        if not current_user:
            return jsonify({'message': 'Authorized user not found in database!'}), 401

        # Avoid returning password hash in the user object
        current_user_safe = {
            'id': str(current_user['_id']),
            'username': current_user['username'],
            'role': current_user['role']
        }

        return f(current_user_safe, *args, **kwargs)

    return decorated
