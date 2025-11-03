import os
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_BREAK

BASE = r"d:\clarifai"
REPORTS = os.path.join(BASE, "reportshelp")
DOCX_PATH = os.path.join(REPORTS, "ClarifAI_Complete_Report.docx")
PDF_PATH = os.path.join(REPORTS, "ClarifAI_Complete_Report.pdf")
MD_PATH = os.path.join(REPORTS, "ClarifAI_Complete_Report.md")

# Collect code files for appendices
CODE_DIRS = [
    os.path.join(BASE, "contexts"),
    os.path.join(BASE, "services"),
    os.path.join(BASE, "app"),
    os.path.join(BASE, "types"),
    os.path.join(BASE, "constants"),
]
EXCLUDE_NAMES = {".git", "assets", ".venv_report", ".venv_build"}
TEXT_EXTS = {".ts", ".tsx", ".js", ".json", ".md", ".py"}

# Read markdown content (base narrative)
try:
    with open(MD_PATH, 'r', encoding='utf-8') as f:
        md_lines = f.read().splitlines()
except Exception:
    md_lines = []

# Create DOCX
doc = Document()

# Page setup
for section in doc.sections:
    section.left_margin = Inches(1.5)
    section.right_margin = Inches(1)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)

# Base style: Times New Roman 12
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
style.font.size = Pt(12)

# Code style (monospace)
if 'Code' not in doc.styles:
    code_style = doc.styles.add_style('Code', WD_STYLE_TYPE.CHARACTER)
else:
    code_style = doc.styles['Code']
code_style.font.name = 'Courier New'
code_style._element.rPr.rFonts.set(qn('w:eastAsia'), 'Courier New')
code_style.font.size = Pt(9)

# Helpers
def add_heading(text, level=1):
    p = doc.add_paragraph()
    run = p.add_run(text.upper())
    run.bold = True
    if level == 1:
        run.font.size = Pt(16)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    else:
        run.font.size = Pt(12)
    p.paragraph_format.line_spacing = 1.5
    return p

def add_para(text=""):
    p = doc.add_paragraph(text)
    p.paragraph_format.line_spacing = 1.5
    return p

# Header/Footer basic
for section in doc.sections:
    header = section.header
    ph = header.paragraphs[0]
    ph.text = 'ClarifAI – A Mobile Health Assistant\t'
    footer = section.footer
    pf = footer.paragraphs[0]
    pf.text = 'Department of Computer Science, Christ University'

# Title Page
add_heading('TITLE PAGE', 1)
add_para('Project Title: ClarifAI – A Mobile Health Assistant for Document Understanding, Reminders, and Emergency Support')
add_para('Department: Department of Computer Science, Christ University')
add_para('Degree/Programme: BCA')
add_para('Batch/Year: 2024–2025')
add_para('Student: [Your Name] | Register No.: [Your Register Number]')
add_para('Guide/Supervisor: [Guide Name], [Designation]')
add_para('Place: [City] | Date: [Month Year]')

# Certificate
doc.add_page_break()
add_heading('CERTIFICATE', 1)
add_para('This is to certify that the project report entitled ClarifAI – A Mobile Health Assistant for Document Understanding, Reminders, and Emergency Support submitted by [Your Name], Register Number [Your Register Number], in partial fulfillment of the requirements for the award of the degree of Bachelor of Computer Applications (BCA), is a record of the candidates own work carried out under my supervision and guidance.')
add_para('Supervisor: [Guide Name], [Designation]')
add_para('Department of Computer Science, Christ University')
add_para('Date: [Date]')

# Acknowledgements
doc.add_page_break()
add_heading('ACKNOWLEDGEMENTS', 1)
add_para('I would like to express my sincere gratitude to my guide [Guide Name] for consistent support, insightful feedback, and encouragement throughout the development of this project. I am grateful to the faculty and staff of the Department of Computer Science, Christ University for providing necessary facilities and a conducive academic environment. I thank my peers and family for their motivation and assistance. Finally, I acknowledge all opensource communities, framework authors, and cloud providers whose tools made this work possible.')

# Abstract
doc.add_page_break()
add_heading('ABSTRACT', 1)
add_para('ClarifAI is a crossplatform mobile application that helps users understand medical documents, manage medication reminders, and trigger emergency alerts with location context. Built with React Native (Expo Router) and powered by Firebase Authentication & Firestore, the app enables users to scan medical documents via the Google Vision API (OCR), stores reports locally, and provides an AI assistant to explain report contents in simple language. Users can create and manage medication reminders with push notifications using Expo Notifications and maintain personal health information and emergency contacts. The solution streamlines patient selfcare by combining document understanding, health data organization, and timely reminders within a single, userfriendly interface. This report details the analysis, design, implementation, and testing of ClarifAI, along with limitations and future enhancements.')

# Table of Contents (placeholder text; Word users can update fields)
doc.add_page_break()
add_heading('TABLE OF CONTENTS', 1)
add_para('This page intentionally left for automatic Table of Contents generation in Word. Use References -> Table of Contents to insert. (TOC pages use Roman numerals per guidelines).')

# Lists
doc.add_page_break()
add_heading('LIST OF TABLES', 1)
add_para('Table 1. Module Overview and Responsibilities')
add_para('Table 2. Functional Requirements Traceability Matrix')
add_para('Table 3. Test Case Summary')

doc.add_page_break()
add_heading('LIST OF FIGURES', 1)
add_para('Fig 1. HighLevel Architecture Block Diagram')
add_para('Fig 2. ER Diagram (Conceptual)')
add_para('Fig 3. Data Flow Diagram (Level 0)')
add_para('Fig 4. Use Case Diagram')
add_para('Fig 5. Key UI Screens (Scanner, Reports, Chat, Reminders, Emergency)')

# Chapter 1
doc.add_page_break()
add_heading('1. INTRODUCTION', 1)
add_heading('1.1 OVERVIEW OF THE SYSTEM', 2)
add_para('ClarifAI is a personal mobile health assistant designed to reduce friction in interpreting medical information and managing personal health tasks. It provides OCRbased scanning, AIassisted explanations, medication reminders with notifications, and an emergency alert flow. The app is built with Expo Router, React Native 0.79, TypeScript, and integrates Firebase Auth & Firestore, Google Vision API, and TanStack Query for async state.')

# Chapter 2
doc.add_page_break()
add_heading('2. SYSTEM ANALYSIS', 1)
add_heading('2.1 EXISTING SYSTEM', 2)
add_para('Traditional apps address isolated problems—pill reminders, scanning utilities, or chatbots—but rarely integrate all. Users face fragmented experiences, poor guidance interpreting medical documents, and limited personalization.')
add_heading('2.1.1 LIMITATIONS OF EXISTING SYSTEM', 2)
add_para('Limitations include lack of AIguided explanations, fragmented user journeys, minimal localization, and weak offline support. Data is siloed, and OCR performance varies.')
add_heading('2.2 PROPOSED SYSTEM', 2)
add_para('ClarifAI unifies scanning (OCR), AI explanations, reminders, and emergency workflows in a single app, with local persistence via AsyncStorage and optional cloud user profiles via Firestore.')
add_heading('2.3 LITERATURE REVIEW', 2)
add_para('We surveyed literature across mobile health, OCR, LLMbased assistants, and adherence interventions. Prior works indicate that simplified language explanations improve comprehension and that timely reminders enhance adherence. OCR + NLP pipelines are effective for semistructured documents.')
add_heading('2.4 FUNCTIONAL REQUIREMENTS', 2)
add_para(' Authentication, Profile Setup\n Report Management (scan/import, OCR, save, view, search)\n AI Assistant Q&A per report\n Reminders CRUD & scheduling\n Emergency alert with location\n Localization with persistence')
add_heading('2.5 SOFTWARE AND HARDWARE REQUIREMENTS', 2)
add_para('Software: Expo SDK 53, React Native, TypeScript, Firebase, Expo Notifications/Location, Google Vision API. Hardware: Android/iOS devices or emulator, development workstation with Node/Bun.')

# Chapter 3 (Design)
doc.add_page_break()
add_heading('3. SYSTEM DESIGN', 1)
add_heading('3.1 BLOCK DIAGRAM', 2)
add_para('Layers: UI (Expo Router screens), Contexts (Auth, Language, Reminder), Services (OCR, Reports, Chat, Notifications), External (Firebase, Vision API, LLM).')
add_heading('3.2 DATABASE DESIGN', 2)
add_para('Local: AsyncStorage for reports/reminders. Cloud: Firestore for user profiles; future extension for reports/reminders sync.')
add_heading('3.3 ER DIAGRAM', 2)
add_para('Entities: User, Report, Reminder, EmergencyContact (future). Relationships: User 1..* Report, User 1..* Reminder.')
add_heading('3.4 DATA FLOW DIAGRAM', 2)
add_para('User  Scanner  OCR  Report Store  Reports List; User  Reports  Chat; User  Reminders  Notifications; User  Emergency  Location.')
add_heading('3.5 USE CASE DIAGRAM', 2)
add_para('Actor: User. Use cases: Login, Profile Setup, Scan Doc, Save Report, Ask AI, Manage Reminders, Emergency Alert.')
add_heading('3.6 USER INTERFACE DESIGN', 2)
add_para('Consistent color palette, accessible typography, native gestures, clear action feedback, and progressive disclosure.')

# Chapter 4 (Implementation)
doc.add_page_break()
add_heading('4. IMPLEMENTATION', 1)
add_heading('4.1 SOURCE CODE', 2)
add_para('Key modules: AuthContext (Firebase Auth/Firestore), LanguageContext (i18n), ReminderContext (AsyncStorage + Notifications), ocrService (Google Vision API), chatService (LLM endpoint), reportService (AsyncStorage CRUD).')
add_heading('4.2 SCREEN SHOTS', 2)
add_para('Screens to include in final print: Auth, Profile Setup, Scanner, OCR result, Reports list/detail, Chat, Reminders, Emergency.')

# Chapter 5 (Testing)
doc.add_page_break()
add_heading('5. TESTING', 1)
add_heading('5.1 TEST STRATEGIES', 2)
add_para('Unit tests for services, functional device tests for user flows, and integration tests across OCR  Report  Chat.')
add_heading('5.1.1 UNIT TESTING', 2)
add_para('reportService CRUD over AsyncStorage; ocrService handling when no text detected; Reminder scheduling operations.')
add_heading('5.1.2 FUNCTIONAL TESTING', 2)
add_para('New user signup  profile setup  tabs; Scan  save  chat; reminders CRUD and verification; emergency countdown behaviors.')
add_heading('5.1.3 INTEGRATION TESTING', 2)
add_para('OCR text becomes available to chat; language changes reflected across UI.')
add_heading('5.2 TEST CASES AND REPORTS', 2)
add_para('Tabular summaries (ID, Precondition, Steps, Expected, Actual, Status) for unit, functional, and integration suites.')

# Chapter 6 (Conclusion)
doc.add_page_break()
add_heading('6. CONCLUSION', 1)
add_para('ClarifAI demonstrates a unified approach to document understanding, AIassisted explanations, reminders, and emergency support. Limitations include reliance on external OCR/LLM services and localonly report storage by default. Future work: secure config, Firestorebacked reports/reminders, robust phone OTP, precise scheduled notifications, richer multilingual support, and stronger privacy controls for AI prompts.')

# References
doc.add_page_break()
add_heading('REFERENCES', 1)
add_para('[1] React Native & Expo documentation (Notifications, Router, CLI).')
add_para('[2] Firebase Authentication & Firestore documentation.')
add_para('[3] Google Cloud Vision API documentation for OCR.')
add_para('[4] Prior coursework materials in reportshelp/additionalcontexts/.')

# Appendices - User Manual
doc.add_page_break()
add_heading('APPENDIX A: USER MANUAL', 1)
add_para('Getting Started: Install app via Expo. Login/Signup, complete profile. Scanner: choose image or capture photo; OCR extracts text; save as report. Reports: browse, search, open; Chat: ask questions about selected report; Reminders: add/edit/delete with time/frequency; Emergency: trigger countdown, share location; Language: change and persist.')

# Appendices - Additional Diagrams
doc.add_page_break()
add_heading('APPENDIX B: ADDITIONAL DIAGRAMS', 1)
add_para('Include extended DFDs, sequence diagrams, component diagrams as images in the final version (placeholders here).')

# Appendices - Planning
doc.add_page_break()
add_heading('APPENDIX C: PLANNING ARTEFACTS', 1)
add_para('Gantt chart, scope, and division of work among team members (to be filled as per actual project).')

# Appendices - Full Source Listings (auto-insert)
doc.add_page_break()
add_heading('APPENDIX D: FULL SOURCE LISTINGS', 1)

file_count = 0
max_files = 150  # avoid runaway
for root_dir in CODE_DIRS:
    for root, dirs, files in os.walk(root_dir):
        # skip some dirs
        dirs[:] = [d for d in dirs if d not in EXCLUDE_NAMES and not d.startswith('.')]
        for name in files:
            if file_count >= max_files:
                break
            ext = os.path.splitext(name)[1].lower()
            if ext in TEXT_EXTS:
                path = os.path.join(root, name)
                rel = os.path.relpath(path, BASE)
                add_heading(rel, 2)
                try:
                    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                        content = f.read()
                except Exception:
                    content = '(unreadable)'
                # chunk long files
                lines = content.splitlines()
                chunk = []
                for i, ln in enumerate(lines, 1):
                    chunk.append(ln)
                    if len(chunk) >= 80:  # write in chunks for memory
                        p = doc.add_paragraph()
                        r = p.add_run("\n".join(chunk))
                        r.style = code_style
                        p.paragraph_format.line_spacing = 1.0
                        chunk = []
                if chunk:
                    p = doc.add_paragraph()
                    r = p.add_run("\n".join(chunk))
                    r.style = code_style
                    p.paragraph_format.line_spacing = 1.0
                file_count += 1
                # Page break between big files to help pagination
                doc.add_page_break()
        if file_count >= max_files:
            break

# Save DOCX
doc.save(DOCX_PATH)
print('WROTE DOCX', DOCX_PATH)

# Try PDF conversion
try:
    from docx2pdf import convert
    convert(DOCX_PATH, PDF_PATH)
    print('WROTE PDF', PDF_PATH)
except Exception as e:
    print('PDF conversion skipped or failed:', e)
