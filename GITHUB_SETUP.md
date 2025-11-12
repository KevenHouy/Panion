# GitHub Setup Instructions

## Step 1: Install Git

1. **Download Git for Windows**: Visit https://git-scm.com/download/win
2. **Run the installer** and follow the installation wizard
   - Use default settings (recommended)
   - Choose your preferred text editor
   - Accept the default branch name (usually "main")
3. **Restart your terminal/IDE** after installation

## Step 2: Configure Git (First Time Only)

After installing Git, open a terminal and run:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Initialize Repository and Make Initial Commit

Once Git is installed, run these commands in your project directory:

```bash
# Initialize the repository
git init

# Add all files
git add .

# Make the initial commit
git commit -m "Initial commit"
```

## Step 4: Create GitHub Repository

1. Go to https://github.com and sign in (or create an account)
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name it "Panion" (or your preferred name)
5. **Do NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 5: Connect Local Repository to GitHub

After creating the repository on GitHub, you'll see instructions. Run these commands:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/Panion.git

# Rename branch to main (if needed)
git branch -M main

# Push your code to GitHub
git push -u origin main
```

## Alternative: Using SSH (Recommended for Security)

If you prefer using SSH keys:

1. **Generate an SSH key** (if you don't have one):
   ```bash
   ssh-keygen -t ed25519 -C "your.email@example.com"
   ```

2. **Add SSH key to GitHub**:
   - Copy your public key: `cat ~/.ssh/id_ed25519.pub`
   - Go to GitHub Settings > SSH and GPG keys > New SSH key
   - Paste your key and save

3. **Use SSH URL instead**:
   ```bash
   git remote add origin git@github.com:YOUR_USERNAME/Panion.git
   ```

## Quick Reference Commands

```bash
# Check status
git status

# Add files
git add .
git add <filename>

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull from GitHub
git pull

# Check remote
git remote -v
```

## Next Steps

After setup is complete, you can:
- Continue developing your project
- Make commits as you work
- Push changes to GitHub regularly
- Create branches for features
- Use GitHub Issues and Pull Requests for collaboration

