# PhysicsHub - Installation & Deployment Guide

## Table of Contents
1. [Local Installation](#local-installation)
2. [File Structure Verification](#file-structure-verification)
3. [Running the Application](#running-the-application)
4. [Deployment Options](#deployment-options)
5. [Troubleshooting](#troubleshooting)

---

## Local Installation

### Requirements
- Any modern web browser (Chrome, Firefox, Safari, Edge)
- No additional software needed
- No internet required (after first load)

### Installation Steps

#### Option 1: Direct Download
1. Extract all files from the gunner folder
2. Keep the folder structure intact
3. No installation needed!

#### Option 2: From GitHub (if hosted)
```bash
git clone <repository-url>
cd gunner
# Open index.html in browser
```

#### Option 3: Copy to Device
1. Copy entire gunner folder to USB drive
2. Copy to any computer
3. Open index.html

---

## File Structure Verification

### Required Files
Your gunner folder must contain:

```
gunner/
├── index.html              ✓ REQUIRED (main file)
├── README.md              ✓ REQUIRED (documentation)
├── QUICKSTART.md          ✓ RECOMMENDED (quick help)
├── FEATURES.md            ✓ RECOMMENDED (detailed features)
├── INSTALL.md             ✓ RECOMMENDED (this file)
├── css/
│   └── styles.css         ✓ REQUIRED (styling)
├── js/
│   ├── app.js             ✓ REQUIRED (main app)
│   ├── database.js        ✓ REQUIRED (storage)
│   ├── lessons-data.js    ✓ REQUIRED (lessons)
│   └── quiz-data.js       ✓ REQUIRED (quizzes)
└── data/
    ├── lessons.json       ✓ REQUIRED (lessons content)
    └── quizzes.json       ✓ REQUIRED (quizzes)
```

### Verifying Installation

1. **Check folder structure**:
   - Ensure all folders exist (css, js, data)
   - Verify all files are present

2. **Check file sizes**:
   - index.html: ~30KB
   - styles.css: ~50KB
   - app.js: ~60KB
   - lessons.json: ~30KB
   - quizzes.json: ~50KB
   - Total: ~500KB

3. **Quick test**:
   - Open index.html in browser
   - Check if page loads
   - Try searching for "motion"
   - Click a lesson

---

## Running the Application

### Method 1: Direct File Open (Easiest)
```
Windows:
1. Right-click on index.html
2. Select "Open with" → Choose browser
3. Or double-click index.html

Mac:
1. Right-click on index.html
2. Select "Open With" → Choose browser
3. Or double-click and select browser

Linux:
1. Open file manager
2. Navigate to index.html
3. Right-click → Open with browser
4. Or use: firefox index.html
```

### Method 2: Local Server (Recommended for Production)

#### Using Python
```bash
# Python 3.x
python -m http.server 8000

# Python 2.x
python -m SimpleHTTPServer 8000

# Then open: http://localhost:8000
```

#### Using Node.js
```bash
# Install http-server globally
npm install -g http-server

# Run in gunner folder
http-server

# Then open: http://localhost:8080
```

#### Using Ruby
```bash
ruby -run -ehttpd . -p8000
# Then open: http://localhost:8000
```

#### Using PHP
```bash
php -S localhost:8000
# Then open: http://localhost:8000
```

### Method 3: VS Code Live Server
```
1. Install Live Server extension
2. Right-click index.html
3. Select "Open with Live Server"
```

---

## Deployment Options

### Option 1: GitHub Pages (Free, Easy)

**Steps**:
1. Create GitHub account
2. Create new repository (gunner)
3. Upload all files
4. Enable GitHub Pages in settings
5. Access at: `username.github.io/gunner`

**Advantages**:
- Free hosting
- HTTPS enabled
- Easy updates
- Version control

### Option 2: Netlify (Free, Easy)

**Steps**:
1. Go to netlify.com
2. Sign up with GitHub
3. Select gunner repository
4. Deploy automatically

**Advantages**:
- Free tier available
- Automatic deployments
- Fast CDN
- Custom domain option

### Option 3: Vercel (Free, Easy)

**Steps**:
1. Go to vercel.com
2. Import from GitHub
3. Configure (no build needed)
4. Deploy

**Advantages**:
- Free for static sites
- Automatic deployments
- Fast performance
- Easy to use

### Option 4: Shared Hosting

**Upload via FTP**:
1. Get FTP credentials from host
2. Use FTP client (FileZilla, WinSCP)
3. Upload entire gunner folder
4. Access via URL

**Advantages**:
- Own domain possible
- More control
- Professional hosting
- Reliable

### Option 5: Local Network Sharing

**Windows**:
1. File Sharing Settings
2. Share gunner folder
3. Access from other computers on network

**Mac**:
1. System Preferences → Sharing
2. File Sharing → Add gunner folder
3. Share IP address

**Linux**:
1. Use Samba or NFS
2. Share folder
3. Access from other machines

### Option 6: USB Drive

1. Copy entire gunner folder to USB
2. Insert USB in any computer
3. Open index.html from USB
4. Works offline perfectly

---

## Deployment Checklist

### Before Deploying

- [ ] Verify all files present
- [ ] Test index.html opens
- [ ] Check video links work
- [ ] Test search functionality
- [ ] Verify quizzes work
- [ ] Check responsive design
- [ ] Test on mobile device
- [ ] Verify offline functionality

### Post-Deployment

- [ ] Access via public URL
- [ ] Test in different browsers
- [ ] Verify all lessons load
- [ ] Test video playback
- [ ] Check quiz submission
- [ ] Test progress saving
- [ ] Verify responsive on mobile
- [ ] Share with users

---

## Performance Optimization

### For Faster Loading

1. **Browser Caching**:
   - Videos cache automatically
   - JSON data cached locally
   - Subsequent loads are instant

2. **Minimize Requests**:
   - All JS in single files
   - All CSS in single file
   - Only 2 JSON files

3. **CDN Optimization** (if hosted):
   - Use CDN for fast delivery
   - Enable gzip compression
   - Minimize CSS/JS

### Reducing File Size

```bash
# Minify CSS (if needed)
node -e "require('fs').writeFileSync('styles.min.css', require('fs').readFileSync('styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))"

# Minify JS (if needed)
# Use tools like terser, UglifyJS
```

---

## Troubleshooting

### Issue: Page Won't Load
**Causes**:
- Wrong file opened
- Missing files
- Browser incompatibility
- JavaScript disabled

**Solutions**:
1. Make sure index.html is opened (not other files)
2. Verify all files present in correct folders
3. Try different browser
4. Enable JavaScript in browser settings

### Issue: Styling Broken
**Causes**:
- CSS file missing
- CSS file path wrong
- Browser cache

**Solutions**:
1. Verify css/styles.css exists
2. Check CSS path in HTML
3. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
4. Clear browser cache

### Issue: JavaScript Errors
**Causes**:
- JS files missing
- JSON files missing
- Browser compatibility
- Typos in file paths

**Solutions**:
1. Open browser console: F12
2. Check error messages
3. Verify JS files in js/ folder
4. Verify data files in data/ folder
5. Try different browser

### Issue: Data Not Saving
**Causes**:
- localStorage disabled
- Private/Incognito mode
- Storage quota exceeded
- Browser cache cleared

**Solutions**:
1. Enable localStorage in settings
2. Use normal mode (not incognito)
3. Clear old data
4. Use different browser
5. Check storage quota

### Issue: Videos Won't Play
**Causes**:
- No internet connection
- YouTube blocked
- CORS issues
- Invalid video URL

**Solutions**:
1. Check internet connection
2. Check YouTube accessibility
3. Verify video URLs correct
4. Try different video
5. Check firewall settings

### Issue: Poor Performance
**Causes**:
- Slow internet
- Old browser
- Many browser extensions
- Not enough RAM

**Solutions**:
1. Check internet speed
2. Update browser
3. Disable extensions temporarily
4. Close other applications
5. Restart browser

---

## Browser Console Debugging

### View Console (Press F12)
```javascript
// Check if data loaded
console.log(lessonsData)      // Should show array of lessons
console.log(quizzesData)      // Should show array of quizzes

// Check localStorage
localStorage.getItem('physicsHub_progress')
localStorage.getItem('physicsHub_quizAttempts')

// Check stats
db.getStatistics()            // Should show stats object

// Clear data (if needed)
db.clearAllData()             // WARNING: This deletes all progress!
```

---

## Updating Content

### Adding New Lessons

1. Edit `data/lessons.json`
2. Add new lesson object with:
   - Unique ID
   - Title, level, category
   - Notes, video URL
   - Formulas, examples

3. Edit `data/quizzes.json`
4. Add quiz for new lesson

5. Refresh browser
6. New lesson appears automatically!

### Updating Existing Content

1. Edit JSON files
2. Refresh browser
3. Changes appear automatically
4. No redeployment needed

### Removing Lessons

1. Find lesson ID in lessons.json
2. Delete that lesson object
3. Find quiz with same lessonId in quizzes.json
4. Delete that quiz
5. Refresh browser

---

## Backup & Recovery

### Backup Data

```javascript
// Export all progress
const backup = db.exportData();
// Save to file or cloud

// Import backup
db.importData(backup);
```

### User Data Export

Users can export their data:
1. Open browser console (F12)
2. Run: `localStorage`
3. Copy physicsHub_progress
4. Save to file for backup

---

## FAQ

### Q: Can I customize colors?
**A**: Yes! Edit CSS variables in `css/styles.css`

### Q: Can I add more lessons?
**A**: Yes! Add to `data/lessons.json` and restart

### Q: Can I change quiz questions?
**A**: Yes! Edit `data/quizzes.json`

### Q: Will it work offline?
**A**: Yes, but videos need internet (first load only)

### Q: Can multiple people use it?
**A**: Yes, each browser has separate data

### Q: Can I delete user progress?
**A**: Run `db.clearAllData()` in console

### Q: How much space do I need?
**A**: Only ~500KB total

### Q: Is it secure?
**A**: Yes, all data local, no external communication (except videos)

### Q: Can I share it?
**A**: Yes! Upload entire folder to any web host

---

## Support Resources

- **README.md**: Full documentation
- **QUICKSTART.md**: Quick start guide
- **FEATURES.md**: Feature documentation
- **This file**: Installation guide

## Getting Help

If issues persist:
1. Check all documentation
2. Review troubleshooting section
3. Open browser console for errors
4. Try different browser
5. Verify file structure

---

## Next Steps

1. ✅ Verify installation
2. ✅ Open index.html
3. ✅ Test functionality
4. ✅ Choose deployment option
5. ✅ Deploy to web host
6. ✅ Share with users
7. ✅ Add more content
8. ✅ Collect feedback

---

## License & Terms

PhysicsHub is free to use and modify for educational purposes.

Feel free to:
- Use locally
- Host on web
- Modify content
- Share with others
- Customize design

---

**Installation Complete!** 🎉

Start learning physics today with PhysicsHub! 🚀⚛️
