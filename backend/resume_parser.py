import pymupdf


def extract_resume_text(pdf_path):
    text = ""

    with pymupdf.open(pdf_path) as document:
        for page in document:
            text += page.get_text() + "\n"

    return text.strip()


if __name__ == "__main__":
    resume_text = extract_resume_text("resume.pdf")
    print(resume_text)