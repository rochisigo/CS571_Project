import Container from 'react-bootstrap/Container'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import { NavLink } from 'react-router-dom'

function NavBar() {
  return (
    <Navbar expand="sm" variant="dark" className="app-nav">
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="fw-bold">
          🥗 Calorie Tracker
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/" end>
              Profile
            </Nav.Link>
            <Nav.Link as={NavLink} to="/plan">
              My Plan
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavBar
