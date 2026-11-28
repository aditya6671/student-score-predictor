from typing import List, Dict, Any, Union, Literal, Optional
from pydantic import BaseModel, Field, field_validator

class PredictionRequest(BaseModel):
    Hours_Studied: float = Field(..., ge=0.0, le=50.0, description="Hours studied per week")
    Attendance: float = Field(..., ge=0.0, le=100.0, description="Attendance percentage")
    Previous_Scores: float = Field(..., ge=0.0, le=100.0, description="Previous exam score out of 100")
    Sleep_Hours: float = Field(..., ge=1.0, le=16.0, description="Average sleep hours per night")
    Extracurricular_Activities: Literal['Yes', 'No'] = Field(..., description="Participation in extracurriculars")
    Tutoring_Sessions: int = Field(..., ge=0, le=12, description="Number of tutoring sessions per month")
    Access_to_Resources: Literal['Low', 'Medium', 'High'] = Field(..., description="Access to educational resources")
    Parental_Involvement: Literal['Low', 'Medium', 'High'] = Field(..., description="Level of parental involvement")

class FeatureContribution(BaseModel):
    feature: str
    display_name: str
    value: Union[float, int, str]
    contribution: float

class WhatIfItem(BaseModel):
    scenario_id: str
    title: str
    description: str
    factor: str
    change_description: str
    original_value: Union[float, int, str]
    modified_value: Union[float, int, str]
    original_score: float
    modified_score: float
    score_difference: float
    is_applicable: bool

class PredictionResponse(BaseModel):
    predicted_score: float
    rounded_score: int
    classification: str
    score_band: str
    baseline_intercept: float
    contributions: List[FeatureContribution]
    reconstructed_score: float
    what_if_analysis: List[WhatIfItem]

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str

class ScoreBand(BaseModel):
    min: float
    max: float
    label: str

class MetadataResponse(BaseModel):
    project_name: str
    algorithm: str
    dataset_source: str
    target_variable: str
    selected_features: List[str]
    numerical_features: List[str]
    categorical_features: List[str]
    training_samples: int
    testing_samples: int
    cleaning_info: Dict[str, Any]
    evaluation_metrics: Dict[str, float]
    model_comparison: Optional[Dict[str, Any]] = None
    high_score_analysis: Optional[Dict[str, Any]] = None
    intercept: float
    coefficients: Dict[str, float]
    feature_ranges: Dict[str, Any]
    input_defaults: Dict[str, Any]
    score_bands: Dict[str, ScoreBand]
    model_ready: bool

class ScoreDistributionBin(BaseModel):
    bin_range: str
    min_val: float
    max_val: float
    count: int

class CorrelationItem(BaseModel):
    feature_x: str
    feature_y: str
    correlation: float

class BivariateDataPoint(BaseModel):
    x: float
    y: float

class CoefficientItem(BaseModel):
    feature: str
    display_name: str
    coefficient: float
    impact_direction: str

class RandomProfileResponse(BaseModel):
    Hours_Studied: float
    Attendance: float
    Previous_Scores: float
    Sleep_Hours: float
    Extracurricular_Activities: Literal['Yes', 'No']
    Tutoring_Sessions: int
    Access_to_Resources: Literal['Low', 'Medium', 'High']
    Parental_Involvement: Literal['Low', 'Medium', 'High']

class InsightsResponse(BaseModel):
    dataset_overview: Dict[str, Any]
    feature_statistics: Dict[str, Any]
    score_distribution: List[ScoreDistributionBin]
    correlation_matrix: List[CorrelationItem]
    bivariate_relationships: Dict[str, List[BivariateDataPoint]]
    model_performance: Dict[str, float]
    model_comparison: Optional[Dict[str, Any]] = None
    high_score_analysis: Optional[Dict[str, Any]] = None
    regression_coefficients: List[CoefficientItem]
    model_limitations: List[str]
    academic_risk_analysis: Optional[Dict[str, Any]] = None

class RiskPredictionRequest(BaseModel):
    age: int = Field(..., ge=15, le=22, description="Student age in years")
    studytime: int = Field(..., ge=1, le=4, description="Weekly study time: 1 (<2h), 2 (2-5h), 3 (5-10h), 4 (>10h)")
    failures: int = Field(..., ge=0, le=3, description="Past class failures: 0, 1, 2, or 3+")
    absences: int = Field(..., ge=0, le=100, description="Number of school absences")
    schoolsup: Literal['no', 'yes'] = Field(..., description="Extra educational support from school")
    famsup: Literal['no', 'yes'] = Field(..., description="Family educational support")
    paid: Literal['no', 'yes'] = Field(..., description="Extra paid classes")
    activities: Literal['no', 'yes'] = Field(..., description="Extracurricular activities")
    higher: Literal['no', 'yes'] = Field(..., description="Wants to pursue higher education")
    internet: Literal['no', 'yes'] = Field(..., description="Internet access at home")

class RiskActionItem(BaseModel):
    title: str
    description: str

class RiskPredictionResponse(BaseModel):
    predicted_class: str
    is_at_risk: bool
    risk_probability: float
    risk_score_percentage: float
    decision_threshold: float
    result_headline: str
    risk_level: str
    result_explanation: str
    disclaimer: str
    recommended_actions: List[RiskActionItem]
    input_summary: Dict[str, Any]

class RiskRandomProfileResponse(BaseModel):
    age: int
    studytime: int
    failures: int
    absences: int
    schoolsup: Literal['no', 'yes']
    famsup: Literal['no', 'yes']
    paid: Literal['no', 'yes']
    activities: Literal['no', 'yes']
    higher: Literal['no', 'yes']
    internet: Literal['no', 'yes']

class RiskHealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str

class ExperimentalPredictionRequest(BaseModel):
    Previous_Scores: float = Field(..., ge=0.0, le=100.0, description="Previous examination score out of 100")
    Attendance: float = Field(..., ge=0.0, le=100.0, description="Attendance percentage")
    Hours_Studied: float = Field(..., ge=0.0, le=50.0, description="Weekly study hours")
    has_tutoring: Union[bool, int] = Field(..., description="Boolean or 0/1 indicating whether student receives tutoring")

    @field_validator('has_tutoring', mode='before')
    @classmethod
    def validate_has_tutoring(cls, value):
        if isinstance(value, bool):
            return int(value)
        if isinstance(value, int) and value in (0, 1):
            return value
        raise ValueError("has_tutoring must be a boolean or integer 0/1")

class ExperimentalPredictionResponse(BaseModel):
    predicted_score: float
    raw_predicted_score: float
    was_clipped: bool
    model: str
    model_version: str
    experimental: bool
    features_used: List[str]
    disclaimer: str

class ExperimentalRandomProfileResponse(BaseModel):
    Previous_Scores: float
    Attendance: float
    Hours_Studied: float
    has_tutoring: int
