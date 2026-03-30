import pandas as pd
import time

df = pd.read_csv("enrollments.csv", dtype=str)

df.columns = df.columns.str.strip()
df = df.fillna("")

# --- FIX PHONE COMPLETELY ---
def clean_phone(x):
    if not x or x == "nan":
        return ""
    try:
        x = str(x).strip()
        
        # Convert scientific notation
        if "E+" in x or "e+" in x:
            x = str(int(float(x)))
        
        # Remove .0
        if x.endswith(".0"):
            x = x[:-2]
        
        # Remove spaces
        x = x.replace(" ", "")
        
        return "'" + x   # 🔥 IMPORTANT: force Excel TEXT
    except:
        return x

df['Phone'] = df['Phone'].apply(clean_phone)

# --- TIME FIX ---
df['Time'] = pd.to_datetime(df['Time'], errors='coerce')

# --- DATE FIX ---
df['Date'] = pd.to_datetime(df['Date'], errors='coerce', dayfirst=True)
df['Date'] = df['Date'].fillna(df['Time'].dt.date)

# Sort
df = df.sort_values(by=['Date', 'Time'])

# Serial number
df['sr.'] = df.groupby('Date').cumcount() + 1

# Format time
df['Time'] = df['Time'].dt.strftime('%I:%M %p').fillna("")

# Format date
df['Date'] = pd.to_datetime(df['Date']).dt.strftime('%Y-%m-%d')
df.loc[df['Date'].duplicated(), 'Date'] = ""

# Reorder
df = df[['Date', 'sr.', 'Time', 'Name', 'Email', 'Phone', 'Course', 'Message']]

# Save new file every time
filename = f"readable_{int(time.time())}.xlsx"
df.to_excel(filename, index=False)

print(f"✅ Done! Saved as {filename}")