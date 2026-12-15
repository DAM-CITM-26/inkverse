
function Logo() {
  return (
    <div className="logo-container">
      <img
        className="logo"
        src={import.meta.env.BASE_URL + "images/primary-logo.svg"}
        alt="Inkverse"
      />
    </div>
  )
}

export default Logo
