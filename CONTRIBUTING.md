# Contributing to FlowSight

Thank you for your interest in contributing to FlowSight! This document provides guidelines and information for contributors.

## Code of Conduct

Please be respectful and constructive in all interactions. We're here to build something great together.

## How to Contribute

### Reporting Bugs

If you find a bug:

1. Check if the bug has already been reported in [Issues](../../issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, Docker version, etc.)

### Suggesting Features

We welcome feature suggestions! Please:

1. Check if the feature has been suggested in [Issues](../../issues)
2. Create a new issue with:
   - Clear description of the feature
   - Use case and benefits
   - Possible implementation approach
   - Any relevant examples or mockups

### Pull Requests

1. **Fork the Repository**
   ```bash
   git clone https://github.com/yourusername/FlowSight.git
   cd FlowSight
   ```

2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/bug-description
   ```

3. **Make Your Changes**
   - Write clean, readable code
   - Follow existing code style
   - Add tests for new features
   - Update documentation as needed

4. **Test Your Changes**
   ```bash
   # Backend tests
   cd backend
   pytest

   # Frontend tests
   cd frontend
   npm test

   # Integration tests
   docker-compose up -d
   # Manual testing
   ```

5. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

   Use conventional commit messages:
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation changes
   - `style:` - Code style changes (formatting, etc.)
   - `refactor:` - Code refactoring
   - `test:` - Adding or updating tests
   - `chore:` - Maintenance tasks

6. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

   Then create a Pull Request on GitHub with:
   - Clear description of changes
   - Reference to related issues
   - Screenshots/videos if UI changes
   - Test results

## Development Setup

### Backend Development

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Install development dependencies
pip install pytest pytest-cov flake8 black mypy

# Run tests
pytest

# Run linter
flake8 .

# Format code
black .
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Run linter
npm run lint

# Format code
npm run format
```

## Code Style Guidelines

### Python (Backend)

- Follow [PEP 8](https://pep8.org/)
- Use type hints
- Maximum line length: 127 characters
- Use `black` for formatting
- Use `flake8` for linting
- Write docstrings for functions and classes

Example:
```python
from typing import List, Optional

async def get_cameras(
    status: Optional[str] = None
) -> List[Camera]:
    """
    Get all cameras, optionally filtered by status.

    Args:
        status: Camera status to filter by (optional)

    Returns:
        List of Camera objects
    """
    # Implementation
    pass
```

### TypeScript (Frontend)

- Use TypeScript strict mode
- Use functional components with hooks
- Use ES6+ features
- Maximum line length: 100 characters
- Use ESLint for linting
- Use Prettier for formatting

Example:
```typescript
import React, { useState, useEffect } from 'react';
import { Camera } from '../types';

interface CameraListProps {
  onSelect: (camera: Camera) => void;
}

export const CameraList: React.FC<CameraListProps> = ({ onSelect }) => {
  const [cameras, setCameras] = useState<Camera[]>([]);

  useEffect(() => {
    // Implementation
  }, []);

  return (
    <div>
      {/* JSX */}
    </div>
  );
};
```

### Docker

- Use multi-stage builds
- Minimize image size
- Use specific version tags
- Add health checks
- Use .dockerignore

### Kubernetes

- Use resource requests and limits
- Add health checks (liveness/readiness)
- Use ConfigMaps for configuration
- Use Secrets for sensitive data
- Add labels and annotations

## Testing Guidelines

### Backend Tests

- Write unit tests for services
- Write integration tests for API endpoints
- Aim for >80% code coverage
- Use pytest fixtures
- Mock external dependencies

Example:
```python
import pytest
from httpx import AsyncClient
from main import app

@pytest.mark.asyncio
async def test_get_cameras():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/cameras")
        assert response.status_code == 200
        assert len(response.json()) > 0
```

### Frontend Tests

- Write component tests
- Test user interactions
- Test API integration
- Use React Testing Library

Example:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { CameraCard } from './CameraCard';

test('renders camera card', () => {
  const camera = {
    id: 'cam_001',
    name: 'Test Camera',
    status: 'online',
  };

  render(<CameraCard camera={camera} />);
  expect(screen.getByText('Test Camera')).toBeInTheDocument();
});
```

## Documentation

- Update README.md for major features
- Add JSDoc/docstrings for functions
- Update API documentation
- Add examples for new features
- Update architecture docs if needed

## Review Process

1. **Automated Checks**: CI/CD runs tests and linting
2. **Code Review**: Maintainer reviews code
3. **Feedback**: Address review comments
4. **Merge**: Once approved, PR is merged

## Areas for Contribution

### High Priority

- [ ] Real YOLOv8 model integration
- [ ] User authentication system
- [ ] Database persistence layer
- [ ] Advanced analytics features
- [ ] Mobile responsive improvements
- [ ] Performance optimizations

### Medium Priority

- [ ] Additional chart types
- [ ] Camera configuration UI
- [ ] Alert management system
- [ ] Export/report generation
- [ ] Multi-language support
- [ ] Dark mode theme

### Good First Issues

- [ ] Add more unit tests
- [ ] Improve error messages
- [ ] Add loading states
- [ ] Documentation improvements
- [ ] Code cleanup/refactoring
- [ ] UI polish

## Questions?

- Open a [Discussion](../../discussions)
- Join our community chat (if available)
- Email: [contact info]

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to FlowSight! 🚗📊
