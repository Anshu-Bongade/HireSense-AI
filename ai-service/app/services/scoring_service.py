import re
from typing import List, Tuple

SKILL_SYNONYMS = {
    'ml': 'machine learning',
    'ai': 'artificial intelligence',
    'js': 'javascript',
    'ts': 'typescript',
    'node': 'node.js',
    'nodejs': 'node.js',
    'reactjs': 'react',
    'vuejs': 'vue',
    'angularjs': 'angular',
    'sklearn': 'scikit-learn',
    'scikit-learn': 'scikit-learn',
    'tf': 'tensorflow',
    'pytorch': 'pytorch',
    'k8s': 'kubernetes',
    'py': 'python',
    'pg': 'postgresql',
    'mongo': 'mongodb',
    'dl': 'deep learning',
    'nlp': 'natural language processing',
    'cv': 'computer vision',
    'oop': 'object oriented programming',
    'ds': 'data structures',
    'algo': 'algorithms',
    'git': 'git',
    'docker': 'docker',
    'aws': 'amazon web services',
    'gcp': 'google cloud platform',
    'azure': 'microsoft azure',
    'ci/cd': 'ci/cd',
    'restapi': 'rest api',
    'graphql': 'graphql',
}

def normalize_skill(skill: str) -> str:
    """Normalize a skill name using synonyms."""
    lower = skill.lower().strip()
    return SKILL_SYNONYMS.get(lower, lower)

def calculate_skill_match(
    required_skills: list[str],
    resume_text: str,
    extracted_skills: list[str],
) -> Tuple[list[str], list[str], float]:
    """
    Calculate skill match between required skills and resume.
    Returns (matching_skills, missing_skills, score_0_to_60).
    """
    if not required_skills:
        return [], [], 30.0  # Default partial score if no skills specified
    
    resume_lower = resume_text.lower()
    normalized_extracted = [normalize_skill(s) for s in extracted_skills]
    
    matching = []
    missing = []
    
    for skill in required_skills:
        norm_skill = normalize_skill(skill)
        
        # Check in extracted skills
        in_extracted = any(
            norm_skill in normalize_skill(es) or normalize_skill(es) in norm_skill
            for es in extracted_skills
        )
        
        # Check directly in resume text
        in_text = bool(re.search(r'\b' + re.escape(skill.lower()) + r'\b', resume_lower)) or \
                  bool(re.search(r'\b' + re.escape(norm_skill) + r'\b', resume_lower))
        
        if in_extracted or in_text:
            matching.append(skill)
        else:
            missing.append(skill)
    
    score = (len(matching) / len(required_skills)) * 60.0
    return matching, missing, round(score, 2)

def calculate_experience_score(resume_text: str, required_experience: str = "") -> float:
    """Score experience relevance (0-20)."""
    exp_patterns = [
        r'(\d+)\+?\s*years?\s+(?:of\s+)?(?:experience|exp)',
        r'(\d+)-(\d+)\s*years?',
        r'(\d+)\s*years?\s+(?:of\s+)?(?:work|professional)',
    ]
    
    years_found = []
    for pattern in exp_patterns:
        matches = re.findall(pattern, resume_text.lower())
        for m in matches:
            try:
                if isinstance(m, tuple):
                    years_found.append(int(m[0]))
                else:
                    years_found.append(int(m))
            except (ValueError, IndexError):
                pass
    
    if not years_found:
        # Check for internship/fresher keywords
        if any(kw in resume_text.lower() for kw in ['internship', 'intern', 'fresher', 'trainee']):
            return 8.0
        return 5.0
    
    max_years = max(years_found)
    if max_years >= 5:
        return 20.0
    elif max_years >= 3:
        return 16.0
    elif max_years >= 1:
        return 12.0
    else:
        return 6.0

def calculate_project_score(resume_text: str) -> float:
    """Score project experience (0-15)."""
    project_indicators = [
        'project', 'developed', 'built', 'created', 'implemented',
        'designed', 'architected', 'deployed', 'launched', 'led',
    ]
    
    count = sum(1 for kw in project_indicators if kw in resume_text.lower())
    
    if count >= 8:
        return 15.0
    elif count >= 5:
        return 12.0
    elif count >= 3:
        return 8.0
    elif count >= 1:
        return 4.0
    return 0.0

def calculate_education_score(resume_text: str) -> float:
    """Score education relevance (0-5)."""
    high_edu = ['phd', 'ph.d', 'doctorate', 'master', 'm.tech', 'm.e.', 'msc', 'm.sc']
    mid_edu = ['bachelor', 'b.tech', 'b.e.', 'bsc', 'b.sc', 'b.cs', 'engineering degree']
    
    text_lower = resume_text.lower()
    
    if any(edu in text_lower for edu in high_edu):
        return 5.0
    elif any(edu in text_lower for edu in mid_edu):
        return 4.0
    elif 'diploma' in text_lower or 'associate' in text_lower:
        return 2.0
    return 1.0

def calculate_compatibility_score(
    required_skills: list[str],
    resume_text: str,
    extracted_skills: list[str],
) -> dict:
    """Calculate full compatibility score with breakdown."""
    matching_skills, missing_skills, skills_score = calculate_skill_match(
        required_skills, resume_text, extracted_skills
    )
    exp_score = calculate_experience_score(resume_text)
    proj_score = calculate_project_score(resume_text)
    edu_score = calculate_education_score(resume_text)
    
    total = round(skills_score + exp_score + proj_score + edu_score, 1)
    total = min(100.0, total)
    
    return {
        "total": total,
        "skills_score": skills_score,
        "experience_score": exp_score,
        "projects_score": proj_score,
        "education_score": edu_score,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
    }
