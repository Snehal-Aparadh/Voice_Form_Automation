import os, glob

template_dir = r'd:\ecstask\AI_FORMFILLER Copy\templates'
for filepath in glob.glob(os.path.join(template_dir, '*.html')):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'onchange="loadLanguage(this.value)"' in content:
        content = content.replace('onchange="loadLanguage(this.value)"', '')
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Removed onchange from {os.path.basename(filepath)}')
