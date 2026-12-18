# Frontend AI Engineering

Capstone project for building modern, responsive frontend applications with AI-assisted development. The repository is the working foundation for that work: project rules, version control, and documentation come first, and application source will be added as features are built.

**Author:** Patnam Sravan Kumar

## Overview

This project practices frontend engineering with an explicit workflow for using AI tools. The goal is not only a working interface, but code that stays readable, accessible, and easy to review.

Planned work covers:

- Responsive layouts that work across screen sizes
- Reusable interface components
- Accessible HTML and interaction patterns
- Responsible use of AI-assisted development inside a defined set of project rules

## Current Status

The repository is in its setup phase. It includes documentation, license, ignore rules, and Cursor project rules. Application source has not been added yet.

## Technologies

| Technology | Role |
| --- | --- |
| HTML | Structure and accessible markup |
| CSS | Layout, visual design, and responsive behavior |
| JavaScript | Interface behavior |
| Node.js | Local tooling when the application needs it |
| Git and GitHub | Version control and review history |
| Cursor | AI-assisted editing, constrained by project rules |

## Project Structure

```text
frontend-ai-engineering/
├── README.md
├── LICENSE
├── .gitignore
└── .cursor/
    └── rules/
        └── project-rules.mdc
```

| Path | Purpose |
| --- | --- |
| `README.md` | Project overview, setup, and engineering standards |
| `LICENSE` | MIT License |
| `.gitignore` | Keeps dependencies, environment files, and build output out of Git |
| `.cursor/rules/project-rules.mdc` | Rules applied during AI-assisted development |

## Getting Started

**Prerequisites**

- Git
- [Cursor](https://cursor.com)
- Node.js, when a feature needs a local toolchain

**Setup**

1. Clone this repository.
2. Open the project folder in Cursor.
3. Read `.cursor/rules/project-rules.mdc` before adding features.
4. Keep secrets in environment variables. Do not commit `.env` files.

## Engineering Standards

Development in this repository follows the rules in `.cursor/rules/project-rules.mdc`:

- Write clean, readable code and prefer reusable components.
- Build responsive, accessible interfaces with a consistent design.
- Review existing code before changing it, and explain important changes.
- Avoid extra dependencies and confirm major architectural changes before making them.
- Use [Conventional Commits](https://www.conventionalcommits.org/) and keep each change focused.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
