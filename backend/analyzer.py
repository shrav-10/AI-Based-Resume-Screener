import re
import math
import logging

logger = logging.getLogger("analyzer")

# Predefined common English stop words
STOP_WORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can", "can't", "cannot",
    "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few",
    "for", "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll",
    "he's", "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll",
    "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most",
    "mustn't", "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our",
    "ours", "ourselves", "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't",
    "so", "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
    "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too",
    "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't",
    "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's",
    "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself",
    "yourselves"
}

# Extensive technical & business skills taxonomy
SKILLS_TAXONOMY = {
    # Programming Languages
    "python": ["python", "py"],
    "javascript": ["javascript", "js", "ecmascript"],
    "typescript": ["typescript", "ts"],
    "java": ["java"],
    "c++": ["c\\+\\+", "cpp"],
    "c#": ["c#", "csharp"],
    "go": ["golang", "\\bgo\\b"],
    "rust": ["rust", "rustlang"],
    "ruby": ["ruby", "rails"],
    "php": ["php"],
    "swift": ["swift"],
    "kotlin": ["kotlin"],
    "html": ["html", "html5"],
    "css": ["css", "css3"],
    "sql": ["sql"],
    "r": ["\\br\\b"],
    "scala": ["scala"],
    "shell": ["bash", "shell", "powershell"],
    
    # Frameworks & Web Libraries
    "react": ["react", "reactjs", "react.js"],
    "angular": ["angular", "angularjs"],
    "vue": ["vue", "vuejs", "vue.js"],
    "next.js": ["next\\.js", "nextjs"],
    "node.js": ["node\\.js", "nodejs", "node"],
    "express": ["express", "expressjs"],
    "flask": ["flask"],
    "django": ["django"],
    "fastapi": ["fastapi"],
    "spring boot": ["spring boot", "spring"],
    "asp.net": ["asp\\.net", "dotnet"],
    "laravel": ["laravel"],
    "react native": ["react native"],
    "flutter": ["flutter"],
    "jquery": ["jquery"],
    "bootstrap": ["bootstrap"],
    "tailwind": ["tailwind", "tailwindcss"],
    "redux": ["redux", "redux-toolkit"],
    "sass": ["sass", "scss"],
    "graphql": ["graphql", "gql"],
    
    # Databases & Caching
    "mongodb": ["mongodb", "mongo"],
    "postgresql": ["postgresql", "postgres"],
    "mysql": ["mysql"],
    "sqlite": ["sqlite"],
    "redis": ["redis"],
    "cassandra": ["cassandra"],
    "oracle": ["oracle"],
    "firebase": ["firebase", "firestore"],
    "dynamodb": ["dynamodb"],
    "elasticsearch": ["elasticsearch"],
    
    # DevOps, Cloud & Tools
    "git": ["git", "github", "gitlab"],
    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"],
    "aws": ["aws", "amazon web services", "ec2", "s3", "lambda"],
    "gcp": ["gcp", "google cloud", "google cloud platform"],
    "azure": ["azure", "microsoft azure"],
    "ci/cd": ["ci/cd", "continuous integration", "jenkins", "github actions"],
    "terraform": ["terraform"],
    "linux": ["linux", "ubuntu", "debian", "redhat", "centos"],
    "nginx": ["nginx"],
    "prometheus": ["prometheus"],
    "grafana": ["grafana"],
    
    # AI, ML & Data Science
    "machine learning": ["machine learning", "ml"],
    "deep learning": ["deep learning", "dl"],
    "nlp": ["nlp", "natural language processing"],
    "computer vision": ["computer vision", "cv"],
    "pytorch": ["pytorch"],
    "tensorflow": ["tensorflow", "tf"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "pandas": ["pandas"],
    "numpy": ["numpy"],
    "keras": ["keras"],
    "llm": ["llm", "large language model", "gpt", "bert", "openai", "rag"],
    
    # Methodologies, Management & Design
    "agile": ["agile", "scrum", "kanban"],
    "project management": ["project management", "pm"],
    "system design": ["system design", "software architecture"],
    "rest api": ["rest api", "restful", "apis"],
    "microservices": ["microservices", "soa"],
    "websockets": ["websockets", "websocket"],
    "jwt": ["jwt", "json web token"],
    "unit testing": ["unit testing", "jest", "pytest", "mocha", "cypress", "tdd"]
}

# Standard sections in a resume to check structure completeness
RESUME_SECTIONS = {
    "experience": ["experience", "work history", "employment", "professional background"],
    "education": ["education", "academic", "university", "college", "degree"],
    "skills": ["skills", "technical skills", "expertise", "core competencies", "technologies"],
    "projects": ["projects", "personal projects", "portfolio", "key projects"]
}

def clean_text(text):
    """Normalize text: convert to lowercase and remove punctuation."""
    if not text:
        return ""
    text = text.lower()
    # Remove symbols and punctuation, keep alphanumeric and standard spaces
    text = re.sub(r'[^\w\s\+\#\.\-]', ' ', text)
    # Normalize spacing
    return " ".join(text.split())

def tokenize(text):
    """Tokenize clean text into list of words, filtering out stop words."""
    cleaned = clean_text(text)
    words = cleaned.split()
    return [w for w in words if w not in STOP_WORDS and len(w) > 1]

def calculate_tf(tokens):
    """Compute Term Frequency (TF) for a token list."""
    tf = {}
    if not tokens:
        return tf
    total = len(tokens)
    for token in tokens:
        tf[token] = tf.get(token, 0) + 1
    for token in tf:
        tf[token] = tf[token] / total
    return tf

def calculate_cosine_similarity(text1, text2):
    """
    Pure Python TF-IDF and Cosine Similarity between two documents.
    """
    tokens1 = tokenize(text1)
    tokens2 = tokenize(text2)
    
    if not tokens1 or not tokens2:
        return 0.0

    # Build local vocabulary from both documents
    vocabulary = set(tokens1 + tokens2)
    
    # Calculate Term Frequencies (TF)
    tf1 = calculate_tf(tokens1)
    tf2 = calculate_tf(tokens2)
    
    # Calculate simple Document Frequency (DF) across our 2-doc corpus
    # If a word is in a document, count it.
    df = {}
    for word in vocabulary:
        count = 0
        if word in tf1: count += 1
        if word in tf2: count += 1
        df[word] = count
        
    # Calculate TF-IDF vectors
    # Using classic formula: IDF = ln(1 + N_docs / (1 + DF))
    vector1 = {}
    vector2 = {}
    
    for word in vocabulary:
        idf = math.log(1 + 2.0 / (1.0 + df[word]))
        vector1[word] = tf1.get(word, 0.0) * idf
        vector2[word] = tf2.get(word, 0.0) * idf
        
    # Calculate Cosine Similarity
    # dot_product / (norm1 * norm2)
    dot_product = sum(vector1[w] * vector2[w] for w in vocabulary)
    norm1 = math.sqrt(sum(vector1[w] ** 2 for w in vocabulary))
    norm2 = math.sqrt(sum(vector2[w] ** 2 for w in vocabulary))
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
        
    return dot_product / (norm1 * norm2)


def extract_skills(text):
    """
    Scan text using regex boundary checking for common skills taxonomy.
    """
    if not text:
        return []
    
    text_lower = text.lower()
    matched_skills = []
    
    for skill_name, aliases in SKILLS_TAXONOMY.items():
        for alias in aliases:
            # Match word boundary. For aliases with special symbols like C++, C#, we use clean escaping
            # If the alias is a regular word, ensure proper boundaries.
            # \b handles letters but not symbols, so we check carefully.
            if alias.endswith(("+", "#")):
                pattern = r'(?:^|[\s,.\-\/;])' + re.escape(alias) + r'(?:$|[\s,.\-\/;])'
            elif alias.startswith("\\b") or alias.endswith("\\b"):
                pattern = alias
            else:
                pattern = r'\b' + re.escape(alias) + r'\b'
                
            if re.search(pattern, text_lower):
                matched_skills.append(skill_name)
                break  # Stop checking aliases for this skill once matched
                
    return sorted(list(set(matched_skills)))


def check_resume_structure(text):
    """
    Checks if common sections exist in the resume text.
    Returns a dict with section presence and a numeric score (0 to 100).
    """
    if not text:
        return {"sections": {}, "score": 0}
        
    text_lower = text.lower()
    results = {}
    found_count = 0
    
    for section_name, headers in RESUME_SECTIONS.items():
        found = False
        for header in headers:
            # Look for headers, e.g. "Work Experience" or "EDUCATION" on its own line or with clean bounds
            pattern = r'(?:^|\n)\s*' + re.escape(header) + r'\b'
            if re.search(pattern, text_lower):
                found = True
                break
        results[section_name] = found
        if found:
            found_count += 1
            
    score = int((found_count / len(RESUME_SECTIONS)) * 100)
    return {"sections": results, "score": score}


def analyze_skill_gap(resume_text, jd_text):
    """
    Perform a granular skill gap analysis.
    """
    resume_skills = set(extract_skills(resume_text))
    jd_skills = set(extract_skills(jd_text))
    
    matching = sorted(list(resume_skills.intersection(jd_skills)))
    missing = sorted(list(jd_skills.difference(resume_skills)))
    candidate_only = sorted(list(resume_skills.difference(jd_skills)))
    
    # Calculate match rate specifically for skills mentioned in Job Description
    skill_match_rate = 0.0
    if jd_skills:
        skill_match_rate = len(matching) / len(jd_skills)
        
    return {
        "jd_skills": sorted(list(jd_skills)),
        "resume_skills": sorted(list(resume_skills)),
        "matching_skills": matching,
        "missing_skills": missing,
        "candidate_only_skills": candidate_only,
        "skill_match_rate": skill_match_rate
    }


def generate_recommendations_and_questions(matching_skills, missing_skills):
    """
    Generate customized development recommendations and structured interview questions.
    """
    recommendations = []
    interview_questions = []
    
    # 1. Custom recommendations for missing skills
    for skill in missing_skills:
        # Predefined detailed recommendations per key skill
        rec = {
            "skill": skill,
            "suggestion": f"Acquire baseline knowledge of '{skill.capitalize()}'. Build a small demonstration project or complete a certified online program.",
            "impact": "+5% to +10% score boost"
        }
        if skill in ["react", "next.js", "angular", "vue"]:
            rec["suggestion"] = f"Develop a single-page application integrating state management (Redux/Vuex) and API integrations using {skill.capitalize()}."
            rec["impact"] = "+12% Match Improvement"
        elif skill in ["docker", "kubernetes", "ci/cd", "terraform"]:
            rec["suggestion"] = f"Containerize an existing project with Docker, set up a CI/CD automation pipeline (e.g. GitHub Actions), or deploy using Infrastructure-as-code."
            rec["impact"] = "+15% DevOps Index Match"
        elif skill in ["python", "go", "rust", "java"]:
            rec["suggestion"] = f"Learn object-oriented/functional programming patterns in {skill.capitalize()} and practice algorithms or microservice structures."
            rec["impact"] = "+10% Core Lang Match"
        elif skill in ["mongodb", "postgresql", "mysql"]:
            rec["suggestion"] = f"Study relational and non-relational database design. Practice querying, indexing, and optimizing transactions with {skill.capitalize()}."
            rec["impact"] = "+8% Storage Index Match"
            
        recommendations.append(rec)
        
    # If perfect match
    if not missing_skills:
        recommendations.append({
            "skill": "All Job Skills Present!",
            "suggestion": "Outstanding candidate! The profile matches all key skills listed in the job description. Focus on explaining depth of experience.",
            "impact": "Top Tier Applicant"
        })

    # 2. Custom Interview Questions
    # Check matching skills to validate competence
    if matching_skills:
        # Pick up to 3 matching skills
        for skill in matching_skills[:3]:
            interview_questions.append({
                "type": "competency",
                "skill": skill,
                "question": f"In your resume, you listed experience with {skill.capitalize()}. Can you describe a complex problem you resolved using this technology and the architectural choices you made?"
            })
            
    # Check missing skills to test adaptability / conceptual understanding
    if missing_skills:
        for skill in missing_skills[:2]:
            interview_questions.append({
                "type": "adaptability",
                "skill": skill,
                "question": f"We noticed that {skill.capitalize()} is highly valued for this position but wasn't prominently featured in your profile. Are you familiar with its core principles, and how would you approach self-onboarding to master it?"
            })
            
    # Generic question if empty
    if not interview_questions:
        interview_questions.append({
            "type": "general",
            "skill": "general",
            "question": "Can you walk us through the engineering project you are most proud of? What was your individual contribution and technical strategy?"
        })
        
    return recommendations, interview_questions


def evaluate_resume(resume_text, jd_text):
    """
    Main evaluation pipeline.
    Calculates overall ATS Score, Skill Gap Analysis, Structure Check, 
    and generates growth recommendations/interview preparation questions.
    """
    if not resume_text or not jd_text:
        return {
            "ats_score": 0,
            "cosine_similarity": 0,
            "skill_match_rate": 0,
            "gap_analysis": {},
            "structure": {},
            "recommendations": [],
            "interview_questions": []
        }

    # 1. Cosine Similarity (40% Weight)
    semantic_similarity = calculate_cosine_similarity(resume_text, jd_text)
    
    # 2. Skill Gap & Match Rate (40% Weight)
    gap_analysis = analyze_skill_gap(resume_text, jd_text)
    skill_match_rate = gap_analysis["skill_match_rate"]
    
    # 3. Structure Check (20% Weight)
    structure_info = check_resume_structure(resume_text)
    structure_score = structure_info["score"] / 100.0
    
    # Calculate composite ATS score out of 100
    ats_score_raw = (semantic_similarity * 0.40) + (skill_match_rate * 0.40) + (structure_score * 0.20)
    # Clip and convert to percentage (int)
    ats_score = min(100, max(0, int(ats_score_raw * 100)))

    # Boost score slightly if we have match rate and structural compliance (up to 100)
    # Standard engineering touch: Make it sensitive but fair.
    
    # 4. Generate custom recommendations & interview questions
    recs, questions = generate_recommendations_and_questions(
        gap_analysis["matching_skills"], 
        gap_analysis["missing_skills"]
    )
    
    return {
        "ats_score": ats_score,
        "cosine_similarity": round(semantic_similarity * 100, 1),
        "skill_match_rate": round(skill_match_rate * 100, 1),
        "gap_analysis": gap_analysis,
        "structure": structure_info,
        "recommendations": recs,
        "interview_questions": questions
    }
