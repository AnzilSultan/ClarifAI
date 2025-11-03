import os
from pdfminer.high_level import extract_text
import docx2txt

base = r"d:\clarifai\reportshelp"
guidelines_pdf = os.path.join(base, "Project Guidelines.pdf")
sample_docx = os.path.join(base, "Sample Report_2024_Batch.docx")

out_guidelines = os.path.join(base, "Project_Guidelines.txt")
out_sample = os.path.join(base, "Sample_Report_2024_Batch.txt")

# Extract PDF text
pdf_text = extract_text(guidelines_pdf) or ""
with open(out_guidelines, "w", encoding="utf-8") as f:
    f.write(pdf_text)

# Extract DOCX text
docx_text = docx2txt.process(sample_docx) or ""
with open(out_sample, "w", encoding="utf-8") as f:
    f.write(docx_text)

print("WROTE", out_guidelines, out_sample)
