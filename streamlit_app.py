import os
import sys

# Root wrapper to support root-level 'streamlit_app.py' entrypoint on Streamlit Cloud
sys.path.insert(0, os.path.dirname(__file__))

# Import and execute main Streamlit application
from streamlit_app.app import *
