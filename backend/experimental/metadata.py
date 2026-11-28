import os
import json
from backend.experimental.data_loader import get_project_root

def load_experimental_metadata():
    metadata_path = os.path.join(
        get_project_root(),
        'backend',
        'experimental',
        'models',
        'experimental_metadata.json'
    )
    if not os.path.exists(metadata_path):
        return None
    with open(metadata_path, 'r', encoding='utf-8') as f:
        return json.load(f)
