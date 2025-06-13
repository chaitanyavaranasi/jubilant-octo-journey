# Sunset Heights Pet Watch

A web application for reporting and viewing lost pets in the Sunset Heights community of Houston, Texas.

## 🐾 Features

- **Report Lost Pets**: Submit detailed reports with pet name, description, last known location, and contact information
- **View Reports**: Browse all reported lost pets in an easy-to-read card layout
- **Clean UI**: Modern, responsive design with intuitive navigation
- **Real-time Updates**: Reports are immediately visible after submission

## 🚀 Live Demo

**Website**: https://sunset-heights-pets-app-0tpx1co5.devinapps.com/

The application is fully deployed and ready to use!

## 🛠 Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Python 3.12** - Programming language
- **Pydantic** - Data validation and serialization
- **In-memory database** - For proof of concept (data resets on restart)
- **CORS enabled** - For frontend-backend communication

### Frontend
- **React 18** - Frontend framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Modern UI component library
- **Lucide React** - Beautiful icons

## 📁 Project Structure

```
├── backend/                 # FastAPI backend application
│   ├── app/
│   │   └── main.py         # Main FastAPI application
│   ├── pyproject.toml      # Python dependencies
│   └── poetry.lock         # Locked dependencies
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── App.tsx         # Main React component
│   │   └── components/ui/  # UI components
│   ├── package.json        # Node.js dependencies
│   └── .env               # Environment variables
└── README.md              # This file
```

## 🏃‍♂️ Running Locally

### Prerequisites
- Python 3.12+
- Node.js 18+
- Poetry (for Python dependency management)
- npm or pnpm (for Node.js dependencies)

### Backend Setup
```bash
cd backend
poetry install
poetry run fastapi dev app/main.py
```
The backend will be available at http://localhost:8000

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will be available at http://localhost:5173

## 🌐 API Endpoints

- `GET /healthz` - Health check
- `POST /api/pets/report` - Submit a new pet report
- `GET /api/pets/reports` - Get all pet reports
- `GET /api/pets/reports/{id}` - Get specific pet report
- `PUT /api/pets/reports/{id}/status` - Update pet status

## 📝 Pet Report Fields

- **Pet Name** (required) - Name of the lost pet
- **Description** (required) - Detailed description of the pet
- **Last Known Location** (required) - Where the pet was last seen
- **Contact Information** (optional) - Phone number or email
- **Pet Type** (optional) - Dog, Cat, Bird, Rabbit, or Other

## 🚀 Deployment

### Backend
Deployed to Fly.io at: https://app-tvmrhqae.fly.dev/

### Frontend  
Deployed to Devin Apps at: https://sunset-heights-pets-app-0tpx1co5.devinapps.com/

## 🧪 Testing

The application has been thoroughly tested:
- ✅ Pet report submission with all field types
- ✅ Viewing submitted reports
- ✅ Form validation and error handling
- ✅ Responsive design on different screen sizes
- ✅ Frontend-backend API integration
- ✅ Production deployment functionality

## 📸 Screenshots

The application features a clean, modern interface with:
- Tabbed navigation between "Report Lost Pet" and "View Reports"
- Comprehensive form with validation
- Beautiful card layout for displaying pet reports
- Responsive design that works on all devices

## 🤝 Contributing

This is a community project for Sunset Heights, Houston. Feel free to submit issues or pull requests to improve the application.

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ for the Sunset Heights community**
