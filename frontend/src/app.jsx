import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, Users, Calendar, BarChart2, Clock, MessageSquare, 
  Settings, LogOut, Search, Plus, MoreHorizontal, Star, Mail, Trash2 
} from 'lucide-react';

const App = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. GET - Fetch Employees (with Search logic)
  const fetchEmployees = async () => {
    setLoading(true);
    const url = search 
      ? `http://127.0.0.1:8000/employees/search/?skill=${search}` 
      : `http://127.0.0.1:8000/employees/`;
    try {
      const res = await axios.get(url);
      setEmployees(res.data);
    } catch (err) { 
      console.error("API Connect Error:", err); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchEmployees(); 
  }, [search]);

  // 2. DELETE - Remove Employee
  const handleDelete = async (id) => {
    if (window.confirm("Indha employee-a delete pannaலாமா?")) {
      try {
        await axios.delete(`http://127.0.0.1:8000/employees/${id}`);
        fetchEmployees(); // List-a refresh pannum
      } catch (err) {
        alert("Delete panna mudiyala!");
      }
    }
  };

  // 3. POST - Add Member (Dummy Example)
  const handleAddMember = async () => {
    const name = prompt("Enter Name:");
    if (!name) return;
    
    const newEmp = {
      name: name,
      role: "Junior Developer",
      department: "Engineering",
      email: `${name.toLowerCase()}@agendix.com`,
      skills: ["Python", "FastAPI"]
    };

    try {
      await axios.post(`http://127.0.0.1:8000/employees/`, newEmp);
      fetchEmployees();
    } catch (err) {
      alert("Add panna mudiyala!");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] font-sans text-[#334155]">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col fixed h-full z-10">
        <div className="p-6 flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-[#0D9488] rounded-lg flex items-center justify-center text-white font-bold text-sm">A</div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">Agendix</h1>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <NavItem icon={<LayoutDashboard size={18}/>} label="Dashboard" />
          <NavItem icon={<Users size={18}/>} label="Employee" active />
          <NavItem icon={<Settings size={18}/>} label="Settings" />
          <NavItem icon={<LogOut size={18}/>} label="Log Out" color="text-red-500" />
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 ml-64 p-8">
        
        {/* TOP SEARCH (Debounced search logic) */}
        <header className="flex justify-center mb-10">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16}/>
            <input 
              className="w-full pl-12 pr-12 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-teal-100 transition text-sm"
              placeholder="Search by skill (e.g. Python)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </header>

        {/* TITLE & ADD BUTTON */}
        <div className="flex justify-between items-start mb-8 bg-white p-8 rounded-[32px] border border-gray-50 shadow-sm">
          <div>
            <h2 className="text-4xl font-bold text-[#1E293B] mb-2">Employee</h2>
            <p className="text-gray-400 text-sm italic">Manage your team efficiently.</p>
          </div>
          {/* Plus Button Logic */}
          <button 
            onClick={handleAddMember}
            className="p-4 bg-[#0D9488] text-white rounded-full shadow-lg shadow-teal-100 hover:scale-110 active:scale-95 transition"
          >
            <Plus size={24}/>
          </button>
        </div>

        {/* EMPLOYEE LIST */}
        <div className="space-y-3">
          {loading ? (
            <p className="text-center py-10 text-gray-400 animate-pulse">Loading employees...</p>
          ) : employees.length > 0 ? (
            employees.map(emp => (
              <div key={emp.id} className="bg-white p-4 rounded-3xl border border-gray-50 shadow-sm hover:shadow-md transition flex items-center gap-6 group">
                <div className="flex items-center gap-3 w-64">
                  <div className="w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center font-bold text-teal-600">
                    {emp.name.charAt(0)}
                  </div>
                  <p className="text-sm font-bold text-[#1E293B]">{emp.name}</p>
                </div>

                <div className="flex items-center gap-2 text-gray-400 text-xs w-64">
                  <Mail size={14}/> <p>{emp.email}</p>
                </div>

                <div className="flex-1 flex flex-wrap gap-1">
                  {emp.skills.slice(0, 2).map(s => (
                    <span key={s} className="px-3 py-1 bg-gray-50 text-gray-500 text-[10px] rounded-full font-bold uppercase">{s}</span>
                  ))}
                </div>

                <div className="flex items-center gap-4 mr-4">
                  {/* Delete Button Logic */}
                  <button 
                    onClick={() => handleDelete(emp.id)}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                  >
                    <Trash2 size={18} />
                  </button>
                  <MoreHorizontal size={18} className="text-gray-300 cursor-pointer" />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 text-gray-300 bg-white rounded-3xl border border-dashed">
              No employees found for "{search}"
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, color = "text-[#64748B]" }) => (
  <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition ${active ? 'bg-teal-50 text-teal-700 font-bold' : `${color} hover:bg-gray-50`}`}>
    {icon} <span className="text-sm">{label}</span>
  </div>
);

export default App;