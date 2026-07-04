import sys
from analyzer import evaluate_resume

def main():
    print("====================================================")
    print("       Screenify AI - NLP Evaluation Tester")
    print("====================================================")
    
    # 1. Define sample Job Description
    jd_text = """
    We are looking for a Senior Software Engineer to join our growing tech team. 
    You will build user interfaces using React and write backend microservices in Python. 
    Experience with Docker containers, MongoDB, and GraphQL is required. 
    Our team operates in a fast-paced Agile environment.
    """
    
    # 2. Define sample Candidate Resume
    resume_text = """
    Alex Rivera - Full Stack Engineer
    
    EXPERIENCE
    Software Developer at TechCorp (2024 - Present)
    - Designed and implemented beautiful user dashboards in React and TypeScript.
    - Containerized legacy applications using Docker for cloud orchestration.
    - Worked closely with stakeholders in daily Agile scrum meetings.
    
    Software Engineer at DevCo (2022 - 2024)
    - Developed scalable web services in Python and Django.
    - Managed relational data storage layers using MySQL databases.
    - Built desktop utilities using C++ and Qt frameworks.
    
    EDUCATION
    Bachelor of Science in Computer Science - State University
    
    SKILLS
    React, Python, TypeScript, Docker, Agile, C++, MySQL, Git, CSS, Linux
    """

    print("\n--- Input Specifications ---")
    print("JD Core Stacks: React, Python, Docker, MongoDB, GraphQL, Agile")
    print("Resume Core Stacks: React, Python, TypeScript, Docker, Agile, C++, MySQL")

    print("\n--- Running AI Evaluation Pipeline ---")
    analysis = evaluate_resume(resume_text, jd_text)
    
    print("\n================== RESULTS ==================")
    print(f"Composite ATS Score:     {analysis['ats_score']}%")
    print(f"Cosine Similarity Index: {analysis['cosine_similarity']}%")
    print(f"Skill Match Rate:        {analysis['skill_match_rate']}%")
    
    print("\n--- Skill Gap Analysis ---")
    gap = analysis['gap_analysis']
    print(f"Required JD Skills:      {gap['jd_skills']}")
    print(f"Candidate Skills:        {gap['resume_skills']}")
    print(f"Matching Stack:          {gap['matching_skills']}")
    print(f"Missing Stack (GAP):     {gap['missing_skills']}")
    print(f"Bonus Stack (AUX):       {gap['candidate_only_skills']}")
    
    print("\n--- Structural Compliance Check ---")
    struct = analysis['structure']
    print(f"Format Score:            {struct['score']}%")
    print(f"Identified Sections:     {struct['sections']}")
    
    print("\n--- Growth Recommendations ---")
    for idx, rec in enumerate(analysis['recommendations']):
        print(f"  {idx+1}. [{rec['skill'].upper()}] - {rec['suggestion']} (Impact: {rec['impact']})")
        
    print("\n--- Tailored Prep Questions ---")
    for idx, q in enumerate(analysis['interview_questions']):
        print(f"  {idx+1}. [{q['type'].upper()} for {q['skill'].upper()}] - \"{q['question']}\"")
    
    print("=============================================")

if __name__ == '__main__':
    main()
