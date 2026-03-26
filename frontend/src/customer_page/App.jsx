import Chatbot from './Chatbot';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      {/* Mobile-style chat wrapper container */}
      <div className="w-full max-w-md h-[800px] max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 ring-1 ring-black/5 flex flex-col relative animate-fade-in-up">
        <Chatbot />
      </div>
    </div>
  );
}

export default App;
