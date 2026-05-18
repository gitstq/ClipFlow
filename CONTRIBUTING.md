# Contributing to ClipFlow

Thank you for your interest in contributing to ClipFlow! 🎉

## Development Setup

### Prerequisites
- Node.js >= 18
- Rust >= 1.70
- Tauri CLI: `cargo install tauri-cli`

### Steps
1. Fork the repository
2. Clone your fork: `git clone https://github.com/<your-username>/ClipFlow.git`
3. Install frontend dependencies: `cd ClipFlow && npm install`
4. Run in development mode: `cargo tauri dev`

## Pull Request Guidelines

1. Create a feature branch from `main`: `git checkout -b feat/your-feature`
2. Make your changes and commit with [Conventional Commits](https://www.conventionalcommits.org/)
3. Push to your fork and open a Pull Request
4. Ensure all tests pass before submitting

## Issue Reporting

Please use GitHub Issues to report bugs or request features. Include:
- OS and version
- App version
- Steps to reproduce
- Expected vs actual behavior

## Code Style

- **Rust**: Follow `rustfmt` and `clippy` conventions
- **TypeScript/React**: Follow ESLint rules in the project
- Add comments in English for code, Chinese for user-facing strings

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
