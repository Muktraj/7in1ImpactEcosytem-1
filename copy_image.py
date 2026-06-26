import shutil
import sys

src = r"C:\Users\DELL\.gemini\antigravity-ide\brain\bd866837-b170-414b-8d46-f4e5bd9c4fbc\media__1782453469832.jpg"
dst = r"d:\Full Stack Development Practise\7in1ImpactEcosystem\Image\blogImage.jpg"

try:
    shutil.copy(src, dst)
    print("Success")
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
