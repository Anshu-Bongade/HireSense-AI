import re

def clean_text(text: str) -> str:
    """Clean and normalize extracted text."""
    # Remove null bytes
    text = text.replace('\x00', '')
    # Normalize whitespace (but preserve paragraph breaks)
    text = re.sub(r'[ \t]+', ' ', text)
    # Normalize multiple newlines to max 2
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Remove common PDF artifacts
    text = re.sub(r'•\s*', '• ', text)
    text = text.strip()
    return text

def extract_sections(text: str) -> dict:
    """Attempt to identify resume sections."""
    sections = {}
    section_patterns = {
        'skills': r'(?i)(skills?|technical skills?|core competencies|technologies)',
        'experience': r'(?i)(experience|work experience|employment|work history|professional experience)',
        'education': r'(?i)(education|academic|qualification|degree)',
        'projects': r'(?i)(projects?|personal projects?|side projects?|portfolio)',
        'summary': r'(?i)(summary|objective|profile|about me)',
        'certifications': r'(?i)(certifications?|certificates?|achievements?)',
    }
    
    lines = text.split('\n')
    current_section = 'general'
    section_content = []
    
    for line in lines:
        matched = False
        for section_name, pattern in section_patterns.items():
            if re.search(pattern, line.strip()) and len(line.strip()) < 60:
                if section_content:
                    sections[current_section] = '\n'.join(section_content).strip()
                current_section = section_name
                section_content = [line]
                matched = True
                break
        if not matched:
            section_content.append(line)
    
    if section_content:
        sections[current_section] = '\n'.join(section_content).strip()
    
    return sections

def extract_skills_from_text(text: str) -> list[str]:
    """Extract skills using pattern matching."""
    common_skills = [
        'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin',
        'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'Spring',
        'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'Cassandra', 'DynamoDB',
        'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Terraform', 'Ansible', 'Jenkins',
        'TensorFlow', 'PyTorch', 'scikit-learn', 'Pandas', 'NumPy', 'Machine Learning', 'Deep Learning',
        'SQL', 'NoSQL', 'REST', 'GraphQL', 'gRPC', 'Microservices', 'CI/CD',
        'Git', 'Linux', 'Bash', 'PowerShell', 'HTML', 'CSS', 'Tailwind',
        'Figma', 'Tableau', 'Power BI', 'Excel', 'R', 'Scala', 'Hadoop', 'Spark',
        'NLP', 'Computer Vision', 'LangChain', 'ChromaDB', 'Elasticsearch',
    ]
    
    found_skills = []
    text_lower = text.lower()
    
    for skill in common_skills:
        # Match whole word/phrase
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill)
    
    return list(set(found_skills))
