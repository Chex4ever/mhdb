// components/MedicalHistoryTable.tsx
import React from 'react';
import { 
  Table, 
  Tag, 
  Button, 
  Space, 
  Tooltip, 
  Popconfirm, 
  Badge,
  Dropdown,
  MenuProps,
  TableColumnType,
} from 'antd';
import { 
  EyeOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  FileTextOutlined,
  MoreOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { MedicalHistory } from '../types';
import './MedicalHistoryTable.css';

interface MedicalHistoryTableProps {
  data: MedicalHistory[];
  loading?: boolean;
  onEdit?: (record: MedicalHistory) => void;
  onDelete?: (id: number) => void;
  onView?: (record: MedicalHistory) => void;
  showActions?: boolean;
  rowSelection?: any;
  pagination?: any;
  scroll?: any;
}

const MedicalHistoryTable: React.FC<MedicalHistoryTableProps> = ({
  data,
  loading = false,
  onEdit,
  onDelete,
  onView,
  showActions = true,
  rowSelection,
  pagination = { pageSize: 20, showSizeChanger: true },
  scroll = { x: 1500 },
}) => {
  const navigate = useNavigate();

  // Обработчик просмотра деталей
  const handleView = (record: MedicalHistory) => {
    if (onView) {
      onView(record);
    } else {
      navigate(`/medical-history/${record.year}/${record.number}`);
    }
  };

  // Обработчик редактирования
  const handleEdit = (record: MedicalHistory) => {
    if (onEdit) {
      onEdit(record);
    }
  };

  // Обработчик удаления
  const handleDelete = (id: number) => {
    if (onDelete) {
      onDelete(id);
    }
  };

  // Действия для выпадающего меню
  const getActionMenu = (record: MedicalHistory): MenuProps['items'] => [
    {
      key: 'view',
      label: 'Просмотр',
      icon: <EyeOutlined />,
      onClick: () => handleView(record),
    },
    {
      key: 'edit',
      label: 'Редактировать',
      icon: <EditOutlined />,
      onClick: () => handleEdit(record),
    },
    {
      key: 'movements',
      label: 'Перемещения',
      icon: <ClockCircleOutlined />,
    },
    {
      key: 'scans',
      label: 'Сканы документов',
      icon: <FileTextOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Удалить',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => {
        Popconfirm({
          title: 'Удалить историю болезни?',
          description: 'Вы уверены, что хотите удалить эту запись?',
          onConfirm: () => handleDelete(record.id),
        });
      },
    },
  ];

  // Определение цвета статуса
  const getStatusColor = (record: MedicalHistory) => {
    if (record.trup) return 'red';
    if (record.duplicate_check) return 'orange';
    if (record.scan_conclusion === 'done') return 'green';
    return 'blue';
  };

  // Определение иконки статуса
  const getStatusIcon = (record: MedicalHistory) => {
    if (record.trup) return <WarningOutlined />;
    if (record.duplicate_check) return <WarningOutlined />;
    if (record.scan_conclusion === 'done') return <CheckCircleOutlined />;
    return <ClockCircleOutlined />;
  };

  // Форматирование даты
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  // Вспомогательная функция для tooltip статуса
  const getStatusTooltip = (record: MedicalHistory) => {
    const parts = [];
    if (record.trup) parts.push('Смертельный случай');
    if (record.duplicate_check) parts.push('Возможный дубль');
    if (record.scan_conclusion === 'done') parts.push('Скан есть');
    if (record.scan_conclusion === 'required') parts.push('Скан требуется');
    return parts.join(', ') || 'Норма';
  };

  // Определение типа для колонок
  type MedicalHistoryColumnType = TableColumnType<MedicalHistory & { key: string }>;

  // Колонки таблицы
  const columns: MedicalHistoryColumnType[] = [
    {
      title: 'Статус',
      key: 'status',
      width: 80,
      fixed: 'left' as const,
      render: (_: any, record: MedicalHistory) => (
        <Tooltip title={getStatusTooltip(record)}>
          <Badge
            status={getStatusColor(record) as any}
            text={getStatusIcon(record)}
          />
        </Tooltip>
      ),
    },
    {
      title: 'Год/№',
      key: 'year_number',
      width: 120,
      fixed: 'left' as const,
      render: (_: any, record: MedicalHistory) => (
        <Button 
          type="link" 
          onClick={() => handleView(record)}
          style={{ padding: 0, fontWeight: 'bold' }}
        >
          {record.year}/{record.number}
        </Button>
      ),
    },
    {
      title: 'Пациент',
      key: 'patient',
      width: 250,
      render: (_: any, record: MedicalHistory) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>
            {record.patient?.last_name} {record.patient?.first_name} {record.patient?.patronymic}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            {record.patient?.snils ? `СНИЛС: ${record.patient.snils}` : 'СНИЛС не указан'}
          </div>
        </div>
      ),
    },
    {
      title: 'Отделение',
      dataIndex: 'department',
      key: 'department',
      width: 150,
      filters: [
        { text: 'Терапия', value: 'терапия' },
        { text: 'Хирургия', value: 'хирургия' },
        { text: 'Кардиология', value: 'кардиология' },
      ],
      onFilter: (value, record) => {
        // Исправлено: приводим value к string для сравнения
        const filterValue = value as string;
        return record.department?.includes(filterValue) || false;
      },
    },
    {
      title: 'Даты',
      key: 'dates',
      width: 200,
      render: (_: any, record: MedicalHistory) => (
        <div>
          <div>Поступление: {formatDate(record.date_in)}</div>
          <div>Выписка: {formatDate(record.date_out)}</div>
        </div>
      ),
    },
    {
      title: 'Диагноз',
      dataIndex: 'ds',
      key: 'ds',
      width: 250,
      ellipsis: true,
    },
    {
      title: 'Оплата',
      dataIndex: 'payment_type',
      key: 'payment_type',
      width: 100,
      render: (type: string) => {
        const types: Record<string, { text: string; color: string }> = {
          oms: { text: 'ОМС', color: 'green' },
          budget: { text: 'Бюджет', color: 'blue' },
          other: { text: 'Другое', color: 'gray' },
        };
        const config = types[type] || { text: type, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Исход',
      dataIndex: 'result',
      key: 'result',
      width: 120,
      render: (result: string) => {
        const results: Record<string, { text: string; color: string }> = {
          died: { text: 'Умер', color: 'red' },
          discharged: { text: 'Выписан', color: 'green' },
          transferred: { text: 'Переведен', color: 'blue' },
        };
        const config = results[result] || { text: result, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Дефект',
      dataIndex: 'defect_code',
      key: 'defect_code',
      width: 100,
      render: (code: string) => 
        code ? <Tag color="orange">{code}</Tag> : '-',
    },
    {
      title: 'Актуализация',
      dataIndex: 'actualization_date',
      key: 'actualization_date',
      width: 120,
      render: formatDate,
      sorter: (a: MedicalHistory, b: MedicalHistory) => 
        new Date(a.actualization_date || 0).getTime() - new Date(b.actualization_date || 0).getTime(),
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: MedicalHistory) => (
        <Space size="small">
          <Tooltip title="Просмотр">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
              size="small"
            />
          </Tooltip>
          
          <Tooltip title="Редактировать">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
            />
          </Tooltip>
          
          <Dropdown menu={{ items: getActionMenu(record) }} trigger={['click']}>
            <Button
              type="text"
              icon={<MoreOutlined />}
              size="small"
            />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <Table<MedicalHistory & { key: string }>
      columns={columns}
      dataSource={data.map(item => ({ ...item, key: `${item.year}-${item.number}` }))}
      loading={loading}
      rowSelection={rowSelection}
      pagination={pagination}
      scroll={scroll}
      size="middle"
      bordered
      rowClassName={(record) => {
        if (record.trup) return 'row-death';
        if (record.duplicate_check) return 'row-duplicate';
        return '';
      }}
    />
  );
};

export default MedicalHistoryTable;