# Contributing to CreatorRise

Thank you for your interest in contributing to CreatorRise! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## How to Contribute

### Reporting Bugs

1. Check the [Issues](https://github.com/CreatorRIse/CreatorRise/issues) page to see if the bug has already been reported
2. If not, create a new issue with:
   - A clear, descriptive title
   - Steps to reproduce the behavior
   - Expected vs actual behavior
   - Screenshots if applicable
   - Your environment (OS, browser, Node.js version)

### Suggesting Features

1. Check existing issues and discussions for similar suggestions
2. Open a new issue with the `feature request` label
3. Describe the feature and why it would be valuable

### Pull Requests

1. Fork the repository and create your branch from `main`
2. Install dependencies with `npm install`
3. Make your changes following the code style below
4. Test your changes thoroughly
5. Update documentation if needed
6. Submit a pull request with a clear description

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/CreatorRise.git
cd CreatorRise

# Install dependencies
npm install

# Set up your environment
cp .env.example .env

# Start development
npm run dev
```

## Code Style

- **TypeScript** for all source files
- **Functional components** with hooks in React
- **Tailwind CSS** for styling (no inline styles)
- **Descriptive variable names** over abbreviations
- **Small, focused commits** with clear messages

## Project Structure

- `client/src/pages/` — Route-level page components
- `client/src/components/` — Reusable UI components
- `server/` — Express API routes and database logic
- `shared/` — Shared types and schemas

## Questions?

Feel free to open an issue or reach out on [Twitter/X](https://x.com/CreatorRise_).
