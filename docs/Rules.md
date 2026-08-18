# QuMail - Development Rules & Guidelines

---

## 1. What to Use

### Frontend (React)
✅ **Use**:
- Functional components with hooks (useState, useEffect, useContext)
- Tailwind CSS for all styling (no inline styles)
- Axios for API calls (with error handling)
- React Router for navigation
- Lucide React for icons
- React Hook Form for form validation
- Destructuring and spread operators
- Async/await for asynchronous operations
- Environment variables for API base URL

✅ **Code Style**:
```jsx
// ✅ Good
const [emails, setEmails] = useState([]);
const handleSend = async () => { ... };
<div className="flex items-center gap-2">...</div>
```

### Backend (Python/FastAPI)
✅ **Use**:
- Pydantic models for request/response validation
- Type hints for all function signatures
- Async/await for I/O operations
- Try-except blocks for error handling
- Environment variables for sensitive data (Gmail credentials)
- SQLAlchemy or raw SQLite for database operations
- Logging module for debugging
- CORS middleware for frontend communication

✅ **Code Style**:
```python
# ✅ Good
from pydantic import BaseModel
from typing import Optional

class EmailRequest(BaseModel):
    email: str
    password: str
    security_level: int = 1

async def send_email(data: EmailRequest) -> dict:
    try:
        # logic here
        return {"success": True}
    except Exception as e:
        logger.error(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
```

### Security
✅ **Use**:
- HTTPS in production (localhost HTTP OK for dev)
- Environment variables for credentials
- Input validation on all endpoints
- Parameterized SQL queries (prevent SQL injection)
- Rate limiting on API endpoints (future)
- Quantum key rotation after use

### AI Tools
✅ **Use**:
- **Lovable**: Generate React components from prompts
- **Claude Code**: Backend logic, API design, debugging
- **Cursor**: Code completion, refactoring
- **Context**: Provide PRD.md, Architecture.md for context

---

## 2. What to Avoid

### Frontend
❌ **Avoid**:
- Class components (use functional components)
- Inline styles (use Tailwind classes)
- Direct DOM manipulation (use React state)
- Prop drilling (use Context API if needed)
- Unnecessary re-renders (use React.memo, useCallback)
- Large component files (>300 lines - split into smaller components)
- Console.log in production code
- Hardcoded API URLs (use environment variables)

❌ **Bad Code**:
```jsx
// ❌ Bad
class Login extends Component { ... }
<div style={{margin: '10px'}}>...</div>
document.getElementById('root').innerHTML = ...
```

### Backend
❌ **Avoid**:
- Synchronous I/O operations (use async)
- Raw SQL without parameterization (SQL injection risk)
- Hardcoded credentials (use .env)
- Broad exception handling (catch specific exceptions)
- Blocking operations in async functions
- Circular imports
- Global variables for state management
- Storing passwords in plain text

❌ **Bad Code**:
```python
# ❌ Bad
cursor.execute(f"SELECT * FROM users WHERE email='{email}'")  # SQL injection!
password = "mysecretpassword123"  # Hardcoded!
def slow_function():
    time.sleep(5)  # Blocking!
```

### Libraries to Avoid
❌ **Don't Use**:
- jQuery (React handles DOM)
- Bootstrap (use Tailwind)
- Flask (FastAPI is modern, async)
- Django (too heavy for this use case)
- Redux (overkill - use Context API if needed)
- Webpack (Vite is faster)
- Moment.js (use date-fns or Day.js if needed)

### Error Handling
❌ **Avoid**:
```python
# ❌ Bad
try:
    # code
except:
    pass  # Silent failure!

# ❌ Bad
if error:
    print("Error occurred")  # No logging!
```

✅ **Do**:
```python
# ✅ Good
try:
    # code
except SpecificException as e:
    logger.error(f"Specific error: {e}")
    raise HTTPException(status_code=500, detail=str(e))
```

---

## 3. Boundaries for AI

### What AI Can Do
✅ **AI Tasks**:
- Generate boilerplate code (components, API endpoints)
- Explain concepts (QKD, encryption, SMTP)
- Debug errors (provide error message + code snippet)
- Refactor code (improve readability, performance)
- Generate test cases
- Create documentation
- Suggest optimizations

### What AI Cannot Do
❌ **AI Limitations**:
- Make architectural decisions (human must decide)
- Write production code without review (always review AI output)
- Access external APIs directly (AI cannot call your backend)
- Know your local file structure (provide context)
- Replace human testing (always test manually)
- Understand business logic without context (provide PRD)

### AI Prompt Guidelines
✅ **Good Prompts**:
```
"Create a React component for email login with:
- Email and password inputs
- Form validation
- Submit button
- Error display
- Tailwind CSS styling
- Use functional component with hooks"
```

❌ **Bad Prompts**:
```
"Make login page"  # Too vague
```

### AI Context Management
- Always provide relevant .md files (PRD, Architecture, Design)
- Include error messages and stack traces
- Show code snippets (not entire files)
- Specify which phase you're in (check Memory.md)

---

## 4. Code Quality Standards

### Frontend
- Components < 300 lines (split if larger)
- Functions < 50 lines
- Meaningful variable names (no `x`, `temp`)
- Comments for complex logic (not obvious code)
- Consistent indentation (2 spaces)
- No unused imports or variables

### Backend
- Functions < 50 lines (extract helper functions)
- Type hints on all functions
- Docstrings for public functions
- Logging for debugging
- Consistent error handling pattern
- No code duplication (DRY principle)

### Git Commits
- Atomic commits (one feature/fix per commit)
- Descriptive messages:
  - ✅ `feat: add login component with form validation`
  - ❌ `update code`
- Branch naming: `feature/login`, `fix/encryption-bug`

---

## 5. Testing Guidelines

### Manual Testing Checklist
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (error shown)
- [ ] Send email (Level 1, 2, 3)
- [ ] Receive email
- [ ] Decrypt email (Level 3)
- [ ] Security level selector works
- [ ] Responsive design (mobile, desktop)

### Automated Testing (Future)
- Unit tests for encryption functions
- Integration tests for API endpoints
- E2E tests with Playwright/Cypress

---

**Document Version**: 1.0  
**Last Updated**: 2026-08-15  
**Enforced By**: All team members & AI tools
