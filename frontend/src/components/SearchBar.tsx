// components/SearchBar.tsx
import React, { useState } from 'react';
import { 
  Input, 
  Select, 
  Button, 
  DatePicker, 
  Form, 
  Row, 
  Col, 
  Card,
  Space,
  Switch,
  Tag,
} from 'antd';
import { 
  SearchOutlined, 
  ReloadOutlined,
  FilterOutlined,
  CalendarOutlined,
  UserOutlined,
  NumberOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import './SearchBar.css';

const { Option } = Select;
const { RangePicker } = DatePicker;

export interface SearchParams {
  search?: string;
  year?: number;
  number?: number;
  department?: string;
  patient_name?: string;
  date_range?: [dayjs.Dayjs, dayjs.Dayjs];
  trup?: boolean;
  payment_type?: string;
  result?: string;
  with_scan?: boolean;
  with_defect?: boolean;
}

interface SearchBarProps {
  onSearch: (params: SearchParams) => void;
  onReset?: () => void;
  loading?: boolean;
  initialValues?: SearchParams;
  showAdvanced?: boolean;
  onToggleAdvanced?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onReset,
  loading = false,
  initialValues = {},
  showAdvanced = false,
  onToggleAdvanced,
}) => {
  const [form] = Form.useForm();
  const [advancedVisible, setAdvancedVisible] = useState(showAdvanced);

  const handleSearch = (values: any) => {
    const params: SearchParams = {
      ...values,
      year: values.year ? parseInt(values.year) : undefined,
      number: values.number ? parseInt(values.number) : undefined,
    };
    
    // Обработка диапазона дат
    if (values.date_range && values.date_range.length === 2) {
      params.date_range = values.date_range;
    }
    
    onSearch(params);
  };

  const handleReset = () => {
    form.resetFields();
    if (onReset) {
      onReset();
    }
  };

  const toggleAdvanced = () => {
    setAdvancedVisible(!advancedVisible);
    if (onToggleAdvanced) {
      onToggleAdvanced();
    }
  };

  // Статистика поиска (можно получать из API)
  const searchStats = [
    { label: 'Всего ИБ', value: '1,245' },
    { label: 'За месяц', value: '89' },
    { label: 'Смертей', value: '12' },
    { label: 'Дублей', value: '5' },
  ];

  return (
    <Card 
      className="search-bar-card"
      title={
        <Space>
          <SearchOutlined />
          <span>Поиск историй болезни</span>
        </Space>
      }
      extra={
        <Button 
          type="link" 
          icon={<FilterOutlined />}
          onClick={toggleAdvanced}
        >
          {advancedVisible ? 'Скрыть фильтры' : 'Доп. фильтры'}
        </Button>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSearch}
        initialValues={initialValues}
      >
        <Row gutter={[16, 16]}>
          {/* Основные поля поиска */}
          <Col xs={24} md={8}>
            <Form.Item name="search" label="Быстрый поиск">
              <Input
                placeholder="№ ИБ, ФИО, диагноз..."
                allowClear
                prefix={<SearchOutlined />}
              />
            </Form.Item>
          </Col>
          
          <Col xs={12} md={4}>
            <Form.Item name="year" label="Год">
              <Select 
                placeholder="Все года"
                allowClear
                showSearch
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <Option key={year} value={year}>{year}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          
          <Col xs={12} md={4}>
            <Form.Item name="department" label="Отделение">
              <Select 
                placeholder="Все отделения"
                allowClear
                showSearch
              >
                <Option value="терапия">Терапия</Option>
                <Option value="хирургия">Хирургия</Option>
                <Option value="кардиология">Кардиология</Option>
                <Option value="неврология">Неврология</Option>
                <Option value="гинекология">Гинекология</Option>
              </Select>
            </Form.Item>
          </Col>
          
          <Col xs={24} md={8}>
            <Form.Item label="Действия" style={{ marginTop: 30 }}>
              <Space>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  loading={loading}
                  icon={<SearchOutlined />}
                >
                  Поиск
                </Button>
                <Button 
                  onClick={handleReset}
                  icon={<ReloadOutlined />}
                >
                  Сбросить
                </Button>
              </Space>
            </Form.Item>
          </Col>
        </Row>

        {/* Расширенные фильтры */}
        {advancedVisible && (
          <div className="advanced-filters">
            <Row gutter={[16, 16]}>
              <Col xs={24} md={6}>
                <Form.Item name="number" label="№ истории">
                  <Input
                    placeholder="Номер ИБ"
                    prefix={<NumberOutlined />}
                    type="number"
                  />
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="patient_name" label="ФИО пациента">
                  <Input
                    placeholder="Иванов Иван"
                    prefix={<UserOutlined />}
                  />
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="date_range" label="Период">
                  <RangePicker
                    style={{ width: '100%' }}
                    format="DD.MM.YYYY"
                    placeholder={['С даты', 'По дату']}
                  />
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="payment_type" label="Тип оплаты">
                  <Select placeholder="Все типы" allowClear>
                    <Option value="oms">ОМС</Option>
                    <Option value="budget">Бюджет</Option>
                    <Option value="other">Другое</Option>
                  </Select>
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="result" label="Исход">
                  <Select placeholder="Все исходы" allowClear>
                    <Option value="died">Умер</Option>
                    <Option value="discharged">Выписан</Option>
                    <Option value="transferred">Переведен</Option>
                  </Select>
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="trup" label="Смертельный случай" valuePropName="checked">
                  <Switch checkedChildren="Да" unCheckedChildren="Нет" />
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="with_scan" label="Скан заключения" valuePropName="checked">
                  <Switch checkedChildren="Есть" unCheckedChildren="Все" />
                </Form.Item>
              </Col>
              
              <Col xs={24} md={6}>
                <Form.Item name="with_defect" label="Дефекты" valuePropName="checked">
                  <Switch checkedChildren="Есть" unCheckedChildren="Все" />
                </Form.Item>
              </Col>
            </Row>
          </div>
        )}
      </Form>

      {/* Статистика */}
      <div className="search-stats">
        <Space size="large" wrap>
          {searchStats.map((stat, index) => (
            <div key={index} className="stat-item">
              <span className="stat-label">{stat.label}:</span>
              <Tag color="blue" className="stat-value">{stat.value}</Tag>
            </div>
          ))}
        </Space>
      </div>
    </Card>
  );
};

export default SearchBar;