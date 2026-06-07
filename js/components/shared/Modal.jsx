function Modal({ title, onClose, children }) {
  return (
    <div style={{position:"fixed",top:0,right:0,bottom:0,left:0,background:"rgba(0,0,0,.4)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center"}}
      onClick={onClose}>
      <div className="card" style={{padding:28,minWidth:360,maxWidth:480,width:"100%"}} onClick={(e) => e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <strong style={{fontSize:18}}>{title}</strong>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"var(--muted)"}}>x</button>
        </div>
        {children}
      </div>
    </div>
  );
}
