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

  const canCreateSkills = usePermission("soft-skills:create");
  const canUpdateSkills = usePermission("soft-skills:update");
  const canListCharacteristics = usePermission("characteristics:list");
  const canCreateCharacteristics = usePermission("characteristics:create");
  const canViewUsers = usePermission("users:list");
  const canListTests = usePermission("tests:list");
  const canCreateTests = usePermission("tests:create");
  const canListRoles = usePermission("roles:list");
  const canCreateRoles = usePermission("roles:create");

  const canManageSkills = canCreateSkills || canUpdateSkills;
  const canViewCharacteristics = canListCharacteristics || canCreateCharacteristics;
  const canViewTests = canListTests || canCreateTests;
  const canManageRoles = canListRoles || canCreateRoles;

  return (
    <div className='adm_nav' style={{ padding: '40px' }}>
      <Tab.Container activeKey={activeKey} onSelect={(k) => setActiveKey(k)}>
        <Row>
          <Col className="navcol d-flex flex-column" sm={3}>
            <Nav variant="pills" className="flex-column w-100">
              <h2 style={{ textAlign: 'center' }}>Адмін Панель</h2>
              {canManageSkills && (
                <Nav.Item>
                  <Nav.Link className="navitm" eventKey="first">Керування Скілами</Nav.Link>
                </Nav.Item>
              )}
              {canViewCharacteristics && (
                <Nav.Item>
                  <Nav.Link className="navitm" eventKey="fourth">Характеристики</Nav.Link>
                </Nav.Item>
              )}
              {canViewUsers && (
                <Nav.Item>
                  <Nav.Link className="navitm" eventKey="second">Користувачі</Nav.Link>
                </Nav.Item>
              )}
              {canViewTests && (
                <Nav.Item>
                  <Nav.Link className="navitm" eventKey="third">Тести</Nav.Link>
                </Nav.Item>
              )}
              {canManageRoles && (
                <Nav.Item>
                  <Nav.Link className="navitm" eventKey="fifth">Ролі</Nav.Link>
                </Nav.Item>
              )}
            </Nav>
          </Col>
          <Col sm={9}>
            <Tab.Content>
              <Tab.Pane eventKey="first">{activeKey === 'first' && canManageSkills && <ManageSkills />}</Tab.Pane>
              <Tab.Pane eventKey="second">{activeKey === 'second' && canViewUsers && <UserList />}</Tab.Pane>
              <Tab.Pane eventKey="third">{activeKey === 'third' && canViewTests && <TestList />}</Tab.Pane>
              <Tab.Pane eventKey="fourth">{activeKey === 'fourth' && canViewCharacteristics && <CharacteristicList />}</Tab.Pane>
              <Tab.Pane eventKey="fifth">{activeKey === 'fifth' && canManageRoles && <RoleManager />}</Tab.Pane>
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
    </div>
  );
}

export default PanelTabs;
