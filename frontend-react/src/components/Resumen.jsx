
function Resumen({ ocupadas, libres }) {
  return (
    <section className="resumen">
      <div className="resumen-item">
        <div className="resumen-num resumen-num-ocupadas">
          {ocupadas}
        </div>
        <div className="resumen-txt">Mesas ocupadas</div>
      </div>

      <div className="resumen-item">
        <div className="resumen-num">{libres}</div>
        <div className="resumen-txt">Mesas libres</div>
      </div>
    </section>
  );
}

export default Resumen;
