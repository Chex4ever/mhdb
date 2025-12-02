//components/Layout.tsx
import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, theme, Breadcrumb, MenuProps } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  FileTextOutlined,
  UserOutlined,
  TeamOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  SearchOutlined,
  UploadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Layout.css';
import { medicalHistoryService } from '../services/medicalHistoryService';

const { Header, Sider, Content } = Layout;

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Определяем текущий путь для меню
  const getSelectedKey = () => {
    const path = location.pathname;
    if (path.startsWith('/medical-history')) return '2';
    if (path.startsWith('/patients')) return '3';
    if (path.startsWith('/reports')) return '4';
    if (path.startsWith('/import')) return '5';
    return '1';
  };

  // Меню пользователя
const userMenuItems: MenuProps['items'] = [
  {
    key: 'profile',
    icon: <UserOutlined />,
    label: 'Профиль',
  },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: 'Настройки',
  },
  {
    type: 'divider',
  },
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: 'Выйти',
    danger: true,
  },
];

  // Хлебные крошки
  const breadcrumbItems = [
    { title: 'Главная', href: '/' },
    { title: location.pathname.includes('medical-history') ? 'Истории болезни' : 
             location.pathname.includes('patients') ? 'Пациенты' : 'Дашборд' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        width={250}
        style={{
          background: colorBgContainer,
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div className="logo">
          {collapsed ? 'МИБ' : 'Медицинские истории болезни'}
        </div>
        
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={[
            {
              key: '1',
              icon: <DashboardOutlined />,
              label: <Link to="/">Дашборд</Link>,
            },
            {
              key: '2',
              icon: <FileTextOutlined />,
              label: <Link to="/medical-histories">Истории болезни</Link>,
              children: [
                {
                  key: '2-1',
                  label: <Link to="/medical-histories">Все истории</Link>,
                },
                {
                  key: '2-2',
                  label: <Link to="/medical-histories/search">Поиск</Link>,
                },
                {
                  key: '2-3',
                  label: <Link to="/medical-histories/duplicates">Дубликаты</Link>,
                },
                {
                  key: '2-4',
                  label: <Link to="/medical-histories/deaths">Смертельные случаи</Link>,
                },
              ],
            },
            {
              key: '3',
              icon: <TeamOutlined />,
              label: <Link to="/patients">Пациенты</Link>,
            },
            {
              key: '4',
              icon: <BarChartOutlined />,
              label: 'Отчеты',
              children: [
                {
                  key: '4-1',
                  label: 'Статистика',
                },
                {
                  key: '4-2',
                  label: 'Экспорт в Excel',
                },
              ],
            },
            {
              key: '5',
              icon: <UploadOutlined />,
              label: 'Импорт из МИС',
            },
            {
              key: '6',
              icon: <SettingOutlined />,
              label: 'Администрирование',
              children: [
                {
                  key: '6-1',
                  label: 'Пользователи',
                },
                {
                  key: '6-2',
                  label: 'Справочники',
                },
                {
                  key: '6-3',
                  label: 'Настройки',
                },
              ],
            },
          ]}
        />
      </Sider>
      
      <Layout>
        <Header style={{ 
          padding: 0, 
          background: colorBgContainer,
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: 16,
          paddingRight: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
              }}
            />
            
            <Breadcrumb
              style={{ marginLeft: 16 }}
              items={breadcrumbItems}
            />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button 
              type="text" 
              icon={<SearchOutlined />}
              onClick={() => navigate('/medical-histories/search')}
            >
              Поиск
            </Button>
            
            <Button 
              type="primary" 
              icon={<DownloadOutlined />}
              onClick={() => medicalHistoryService.exportToExcel()}
              // onClick={() => console.log('Export clicked')} // временно
            >
              Экспорт
            </Button>
            
           <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <Avatar 
                  icon={<UserOutlined />}
                  style={{ backgroundColor: '#1890ff', marginRight: 8 }}
                />
                <span>Администратор</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            overflow: 'auto',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;