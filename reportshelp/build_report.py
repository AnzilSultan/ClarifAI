from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
import os

base = r"d:\clarifai\reportshelp"
md_path = os.path.join(base, "ClarifAI_Complete_Report.md")
docx_path = os.path.join(base, "ClarifAI_Complete_Report.docx")

# Read markdown
with open(md_path, 'r', encoding='utf-8') as f:
    lines = f.read().splitlines()

# Create DOCX
document = Document()

# Set page margins: Left 1.5", Right/Top/Bottom 1"
sections = document.sections
for section in sections:
    section.left_margin = Inches(1.5)
    section.right_margin = Inches(1)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)

# Set default font to Times New Roman 12
style = document.styles['Normal']
style.font.name = 'Times New Roman'
style._element.rPr.rFonts.set(qn('w:eastAsia'), 'Times New Roman')
style.font.size = Pt(12)

# Helper to add heading
def add_heading(text, level):
    p = document.add_paragraph()
    run = p.add_run(text.upper())
    run.bold = True
    if level == 1:
        run.font.size = Pt(16)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    else:
        run.font.size = Pt(12)
    return p

# Simple parser: map markdown headings and paragraphs
for line in lines:
    if line.startswith('# '):
        add_heading(line[2:].strip(), 1)
    elif line.startswith('## '):
        add_heading(line[3:].strip(), 2)
    elif line.startswith('---'):
        # horizontal rule -> blank line
        document.add_paragraph()
    elif line.strip() == '':
        document.add_paragraph()
    else:
        p = document.add_paragraph(line)
        p.paragraph_format.line_spacing = 1.5

# Footer text per guidelines
for section in document.sections:
    footer = section.footer
    p = footer.paragraphs[0]
    p.text = 'Department of Computer Science, Christ University'
    p.style = document.styles['Normal']

# Header: Project name (left) and page number (right) - basic text only
for section in document.sections:
    header = section.header
    ph = header.paragraphs[0]
    ph.text = 'ClarifAI – A Mobile Health Assistant\t'

# Save DOCX
document.save(docx_path)
print('WROTE DOCX', docx_path)

# Try PDF conversion
try:
    from docx2pdf import convert
    pdf_path = os.path.join(base, "ClarifAI_Complete_Report.pdf")
    convert(docx_path, pdf_path)
    print('WROTE PDF', pdf_path)
except Exception as e:
    print('PDF conversion skipped or failed:', e)
