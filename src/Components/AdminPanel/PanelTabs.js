import { useState } from 'react';
import Col from 'react-bootstrap/Col';
import Nav from 'react-bootstrap/Nav';
import Row from 'react-bootstrap/Row';
import Tab from 'react-bootstrap/Tab';
import ManageSkills from './ManageSkills.js';
import UserList from './UserList.js';
import TestList from './TestList.js';
import "./PanelTabs.css";
import CharacteristicList from './CharacteristicList.js';
import RoleManager from './RoleManager.js';
import { usePermission } from '../../contexts/PermissionsContext';

function PanelTabs() {
  const [activeKey, setActiveKey] = useState(null);

  const canViewSkills = usePermission("skills:view");
  const canViewCharacteristics = usePermission("characteristics:view");
  const canViewUsers = usePermission("users:view");
  const canViewTests = usePermission("page:constructor");
  const canViewRoles = usePermission("roles:view");

  const hasAnyAccess = canViewSkills || canViewCharacteristics || canViewUsers ||
    canViewTests || canViewRoles;

  if (!hasAnyAccess) {
    return (
      <div className='adm_nav' style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Адмін Панель</h2>
        <p style={{ color: '#666', marginTop: '20px' }}>
          У вас немає доступу до жодного розділу адмін-панелі.
        </p>
      </div>
    );
  }

  return (
    <div className='adm_nav' style={{ padding: '40px' }}>
      <div className="panel-tabs-wrapper">
        <Tab.Container activeKey={activeKey} onSelect={(k) => setActiveKey(k)}>
          <Row>
            <Col className="navcol d-flex flex-column" sm={3}>
              <Nav variant="pills" className="flex-column w-100">
                <h2 style={{ textAlign: 'center' }}>Адмін Панель</h2>
                {canViewSkills && (
                  <Nav.Item>
                    <Nav.Link className="nav-item-link" eventKey="first">Скіли</Nav.Link>
                  </Nav.Item>
                )}
                {canViewCharacteristics && (
                  <Nav.Item>
                    <Nav.Link className="nav-item-link" eventKey="fourth">Характеристики</Nav.Link>
                  </Nav.Item>
                )}
                {canViewUsers && (
                  <Nav.Item>
                    <Nav.Link className="nav-item-link" eventKey="second">Користувачі</Nav.Link>
                  </Nav.Item>
                )}
                {canViewTests && (
                  <Nav.Item>
                    <Nav.Link className="nav-item-link" eventKey="third">Тести</Nav.Link>
                  </Nav.Item>
                )}
                {canViewRoles && (
                  <Nav.Item>
                    <Nav.Link className="nav-item-link" eventKey="fifth">Ролі</Nav.Link>
                  </Nav.Item>
                )}
              </Nav>
            </Col>
            <Col sm={9}>
              <Tab.Content>
                <Tab.Pane eventKey="first">{activeKey === 'first' && canViewSkills && <ManageSkills />}</Tab.Pane>
                <Tab.Pane eventKey="second">{activeKey === 'second' && canViewUsers && <UserList />}</Tab.Pane>
                <Tab.Pane eventKey="third">{activeKey === 'third' && canViewTests && <TestList />}</Tab.Pane>
                <Tab.Pane eventKey="fourth">{activeKey === 'fourth' && canViewCharacteristics && <CharacteristicList />}</Tab.Pane>
                <Tab.Pane eventKey="fifth">{activeKey === 'fifth' && canViewRoles && <RoleManager />}</Tab.Pane>
              </Tab.Content>
            </Col>
          </Row>
        </Tab.Container>
      </div>
    </div>
  );
}

export default PanelTabs;