export const BackgroundElements = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 grid-pattern opacity-60"></div>
      
      {/* Ambient gradient meshes */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-float-slow"></div>
      <div className="absolute top-1/4 -right-32 w-[30rem] h-[30rem] bg-purple-400/15 rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '-3s' }}></div>
      <div className="absolute -bottom-20 left-1/3 w-[28rem] h-[28rem] bg-cyan-400/15 rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '-4.5s' }}></div>
      
      {/* Top light glow beam */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-2xl"></div>
    </div>
  );
};
