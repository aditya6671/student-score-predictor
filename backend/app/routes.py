from typing import Any, Dict
from fastapi import APIRouter, HTTPException, status
from backend.app.schemas import (
    PredictionRequest,
    PredictionResponse,
    HealthResponse,
    MetadataResponse,
    InsightsResponse,
    RandomProfileResponse,
    RiskPredictionRequest,
    RiskPredictionResponse,
    RiskRandomProfileResponse,
    RiskHealthResponse,
    ExperimentalPredictionRequest,
    ExperimentalPredictionResponse,
    ExperimentalRandomProfileResponse
)
from backend.app.predictor import predictor_instance
from backend.risk_model.predictor import risk_predictor_instance
from backend.experimental.predict import experimental_predictor_instance

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
def get_health():
    is_ready = predictor_instance.is_ready()
    return {
        "status": "healthy" if is_ready else "degraded",
        "model_loaded": is_ready,
        "version": "1.0.0"
    }

@router.get("/metadata", response_model=MetadataResponse)
def get_metadata():
    try:
        return predictor_instance.get_metadata()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Model metadata unavailable: {str(exc)}"
        )

@router.post("/predict", response_model=PredictionResponse)
def predict_score(payload: PredictionRequest):
    try:
        result = predictor_instance.predict(payload.model_dump())
        return result
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(exc)}"
        )

@router.post("/random-profile", response_model=RandomProfileResponse)
def get_random_profile():
    try:
        return predictor_instance.sample_random_profile()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Random profile sampling failed: {str(exc)}"
        )

@router.get("/insights", response_model=InsightsResponse)
def get_insights():
    try:
        return predictor_instance.get_insights()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Insights calculation failed: {str(exc)}"
        )

@router.get("/risk/health", response_model=RiskHealthResponse)
def get_risk_health():
    is_ready = risk_predictor_instance.is_ready()
    return {
        "status": "healthy" if is_ready else "degraded",
        "model_loaded": is_ready,
        "version": "1.0.0"
    }

@router.get("/risk/metadata")
def get_risk_metadata():
    try:
        return risk_predictor_instance.get_metadata()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Risk model metadata unavailable: {str(exc)}"
        )

@router.post("/risk/predict", response_model=RiskPredictionResponse)
def predict_academic_risk(payload: RiskPredictionRequest):
    try:
        return risk_predictor_instance.predict(payload.model_dump())
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Risk prediction failed: {str(exc)}"
        )

@router.post("/risk/random-profile", response_model=RiskRandomProfileResponse)
def get_risk_random_profile():
    try:
        return risk_predictor_instance.sample_random_profile()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Risk random profile sampling failed: {str(exc)}"
        )

@router.get("/experimental/metadata")
def get_experimental_metadata():
    try:
        return experimental_predictor_instance.get_metadata()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Experimental model metadata unavailable: {str(exc)}"
        )

@router.post("/experimental/predict", response_model=ExperimentalPredictionResponse)
def predict_experimental_score(payload: ExperimentalPredictionRequest):
    try:
        return experimental_predictor_instance.predict(payload.model_dump())
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Experimental prediction failed: {str(exc)}"
        )

@router.post("/experimental/random-profile", response_model=ExperimentalRandomProfileResponse)
def get_experimental_random_profile():
    try:
        return experimental_predictor_instance.sample_random_profile()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Experimental random profile sampling failed: {str(exc)}"
        )
