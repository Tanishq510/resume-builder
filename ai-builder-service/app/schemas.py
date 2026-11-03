from pydantic import BaseModel, Field
from typing import List


# Mirrors src/types/resume.ts — keep both in sync by hand, there's no shared
# codegen across the TS/Python boundary.


class PersonalInfo(BaseModel):
    fullName: str = ""
    jobTitle: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    website: str = ""
    summary: str = ""


class ExperienceEntry(BaseModel):
    id: str
    company: str = ""
    role: str = ""
    location: str = ""
    startDate: str = ""
    endDate: str = ""
    current: bool = False
    bullets: List[str] = Field(default_factory=list)


class EducationEntry(BaseModel):
    id: str
    school: str = ""
    degree: str = ""
    field: str = ""
    location: str = ""
    startDate: str = ""
    endDate: str = ""
    details: str = ""


class ProjectEntry(BaseModel):
    id: str
    name: str = ""
    link: str = ""
    bullets: List[str] = Field(default_factory=list)


class SkillGroup(BaseModel):
    id: str
    name: str = ""
    skills: List[str] = Field(default_factory=list)


class CertificateEntry(BaseModel):
    id: str
    name: str = ""
    issuer: str = ""
    date: str = ""
    link: str = ""


class ResumeData(BaseModel):
    personalInfo: PersonalInfo
    experience: List[ExperienceEntry] = Field(default_factory=list)
    education: List[EducationEntry] = Field(default_factory=list)
    skills: List[SkillGroup] = Field(default_factory=list)
    projects: List[ProjectEntry] = Field(default_factory=list)
    certificates: List[CertificateEntry] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)


# Internal / request-response types, specific to this service.


class JdRequirements(BaseModel):
    required_skills: List[str] = Field(default_factory=list)
    keywords: List[str] = Field(default_factory=list)
    seniority: str = ""
    responsibilities: List[str] = Field(default_factory=list)


class TailorRequest(BaseModel):
    resume: ResumeData
    job_description: str


class ExperienceBulletResult(BaseModel):
    id: str
    bullets: List[str]


class TailorResult(BaseModel):
    match_score: int
    matched_keywords: List[str]
    missing_keywords: List[str]
    summary: str
    experience: List[ExperienceBulletResult]
    skills_suggestions: List[str]
    notes: List[str]


class EnhanceRequest(BaseModel):
    resume: ResumeData


class EnhanceResult(BaseModel):
    summary: str
    experience: List[ExperienceBulletResult]
    notes: List[str]


class RoastRequest(BaseModel):
    resume: ResumeData


class RoastResult(BaseModel):
    headline: str
    roast_lines: List[str]
    savagery: int = Field(ge=1, le=10)
    silver_lining: str
