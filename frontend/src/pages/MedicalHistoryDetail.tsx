// pages/MedicalHistoryDetail.tsx
import React, { useState } from 'react';
import { 
  Card, 
  Descriptions, 
  Tag, 
  Button, 
  Space, 
  Tabs, 
  Alert, 
  Spin,
  Timeline,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Switch,
  Upload,
  message,
} from 'antd';
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  SaveOutlined, 
  CloseOutlined,
  FileTextOutlined,
  HistoryOutlined,
  UserOutlined,
  MedicineBoxOutlined,
  UploadOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useMedicalHistory, useUpdateMedicalHistory } from '../services/medicalHistoryService';
import MedicalHistoryTable from '../components/MedicalHistoryTable';
import './MedicalHistoryDetail.css';
import dayjs from 'dayjs';

const { TabPane } = Tabs;
const { TextArea } = Input;

const MedicalHistoryDetail: React.FC = () => {
  const { year, number } = useParams<{ year: string; number: string }>();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('info');
  
  const { data: medicalHistory, isLoading, error, refetch } = useMedicalHistory(
    parseInt(year || '0'),
    parseInt(number || '0')
  );
  
  const updateMutation = useUpdateMedicalHistory();

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !medicalHistory) {
    return (
      <Alert
        type="error"
        message="Ошибка загрузки"
        description="Не удалось загрузить данные истории болезни"
        action={
          <Button type="primary" onClick={() => navigate(-1)}>
            Вернуться назад
          </Button>
        }
      />
    );
  }

  const handleEdit = () => {
    form.setFieldsValue({
      ...medicalHistory,
      date_in: medicalHistory.date_in ? dayjs(medicalHistory.date_in) : null,
      date_out: medicalHistory.date_out ? dayjs(medicalHistory.date_out) : null,
      actualization_date: medicalHistory.actualization_date ? dayjs(medicalHistory.actualization_date) : null,
    });
    setEditing(true);
  };

  const handleSave = async (values: any) => {
    try {
      await updateMutation.mutateAsync({
        id: medicalHistory.id,
        data: {
          ...values,
          date_in: values.date_in?.format('YYYY-MM-DD'),
          date_out: values.date_out?.format('YYYY-MM-DD'),
          actualization_date: values.actualization_date?.format('YYYY-MM-DD'),
        },
      });
      message.success('Данные обновлены');
      setEditing(false);
      refetch();
    } catch (error) {
      message.error('Ошибка при обновлении');
    }
  };

  const handleCancel = () => {
    setEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleUploadScan = (file: File) => {
    // Логика загрузки скана
    console.log('Upload scan:', file);
    return false;
  };

  // Форматирование данных для отображения
  const formatValue = (value: any, type: string = 'text') => {
    if (value === null || value === undefined || value === '') {
      return <span style={{ color: '#999' }}>Не указано</span>;
    }
    
    switch (type) {
      case 'date':
        return new Date(value).toLocaleDateString('ru-RU');
      case 'boolean':
        return value ? 'Да' : 'Нет';
      case 'payment_type':
        const paymentTypes: Record<string, string> = {
          oms: 'ОМС',
          budget: 'Местный бюджет',
          other: 'Другое',
        };
        return paymentTypes[value] || value;
      case 'result':
        const results: Record<string, string> = {
          died: 'Умер',
          discharged: 'Выписан',
          transferred: 'Переведен',
        };
        return results[value] || value;
      default:
        return value;
    }
  };

  // Данные для таймлайна перемещений
  const movementItems = medicalHistory.movements?.map((movement, index) => ({
    color: index === 0 ? 'green' : 'blue',
    children: (
      <div>
        <div style={{ fontWeight: 'bold' }}>{movement.subject}</div>
        <div>{new Date(movement.date).toLocaleDateString('ru-RU')}</div>
        {movement.comment && <div style={{ color: '#666' }}>{movement.comment}</div>}
      </div>
    ),
  })) || [];

  return (
    <div className="medical-history-detail">
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* Заголовок и кнопки действий */}
        <Card>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space>
              <Button 
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate(-1)}
              >
                Назад
              </Button>
              <h2 style={{ margin: 0 }}>
                История болезни №{medicalHistory.number}/{medicalHistory.year}
              </h2>
              {medicalHistory.trup && <Tag color="red">Смертельный случай</Tag>}
              {medicalHistory.duplicate_check && <Tag color="orange">Дубль</Tag>}
            </Space>
            
            <Space>
              {editing ? (
                <>
                  <Button 
                    type="primary" 
                    icon={<SaveOutlined />}
                    onClick={() => form.submit()}
                    loading={updateMutation.isPending}
                  >
                    Сохранить
                  </Button>
                  <Button 
                    icon={<CloseOutlined />}
                    onClick={handleCancel}
                  >
                    Отмена
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    icon={<EditOutlined />}
                    onClick={handleEdit}
                  >
                    Редактировать
                  </Button>
                  <Button 
                    icon={<PrinterOutlined />}
                    onClick={handlePrint}
                  >
                    Печать
                  </Button>
                  <Button type="primary">
                    Действия
                  </Button>
                </>
              )}
            </Space>
          </Space>
        </Card>

        {/* Основная информация */}
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Основная информация" key="info" icon={<FileTextOutlined />}>
            <Card>
              {editing ? (
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSave}
                >
                  <Descriptions 
                    bordered 
                    column={2}
                    title="Данные истории болезни"
                  >
                    <Descriptions.Item label="Год" span={1}>
                      <Form.Item name="year" rules={[{ required: true }]}>
                        <Input disabled />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="№ ИБ" span={1}>
                      <Form.Item name="number" rules={[{ required: true }]}>
                        <Input />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Дата поступления" span={1}>
                      <Form.Item name="date_in">
                        <DatePicker style={{ width: '100%' }} />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Дата выписки" span={1}>
                      <Form.Item name="date_out">
                        <DatePicker style={{ width: '100%' }} />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Отделение" span={1}>
                      <Form.Item name="department">
                        <Input />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Месяц" span={1}>
                      <Form.Item name="month">
                        <Input type="number" />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Диагноз" span={2}>
                      <Form.Item name="ds">
                        <TextArea rows={2} />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Тип оплаты" span={1}>
                      <Form.Item name="payment_type">
                        <Select>
                          <Select.Option value="oms">ОМС</Select.Option>
                          <Select.Option value="budget">Бюджет</Select.Option>
                          <Select.Option value="other">Другое</Select.Option>
                        </Select>
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Исход" span={1}>
                      <Form.Item name="result">
                        <Select>
                          <Select.Option value="died">Умер</Select.Option>
                          <Select.Option value="discharged">Выписан</Select.Option>
                          <Select.Option value="transferred">Переведен</Select.Option>
                        </Select>
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Смертельный случай" span={1}>
                      <Form.Item name="trup" valuePropName="checked">
                        <Switch />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Код дефекта" span={1}>
                      <Form.Item name="defect_code">
                        <Input />
                      </Form.Item>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Примечание" span={2}>
                      <Form.Item name="history_comment">
                        <TextArea rows={3} />
                      </Form.Item>
                    </Descriptions.Item>
                  </Descriptions>
                </Form>
              ) : (
                <Descriptions 
                  bordered 
                  column={2}
                  title="Данные истории болезни"
                >
                  <Descriptions.Item label="Год">{medicalHistory.year}</Descriptions.Item>
                  <Descriptions.Item label="№ ИБ">{medicalHistory.number}</Descriptions.Item>
                  <Descriptions.Item label="Дата поступления">
                    {formatValue(medicalHistory.date_in, 'date')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Дата выписки">
                    {formatValue(medicalHistory.date_out, 'date')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Отделение">
                    {formatValue(medicalHistory.department)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Месяц">
                    {formatValue(medicalHistory.month)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Диагноз" span={2}>
                    {formatValue(medicalHistory.ds)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Тип оплаты">
                    {formatValue(medicalHistory.payment_type, 'payment_type')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Исход">
                    {formatValue(medicalHistory.result, 'result')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Смертельный случай">
                    {formatValue(medicalHistory.trup, 'boolean')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Код дефекта">
                    {formatValue(medicalHistory.defect_code)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Скан заключения">
                    {medicalHistory.scan_conclusion === 'done' ? (
                      <Tag color="green">Есть</Tag>
                    ) : medicalHistory.scan_conclusion === 'required' ? (
                      <Tag color="orange">Требуется</Tag>
                    ) : (
                      <Tag>Не требуется</Tag>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Дата актуализации">
                    {formatValue(medicalHistory.actualization_date, 'date')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Примечание" span={2}>
                    {formatValue(medicalHistory.history_comment)}
                  </Descriptions.Item>
                </Descriptions>
              )}
            </Card>
          </TabPane>

          <TabPane tab="Пациент" key="patient" icon={<UserOutlined />}>
            <Card title="Данные пациента">
              {medicalHistory.patient ? (
                <Descriptions bordered column={2}>
                  <Descriptions.Item label="Фамилия">
                    {medicalHistory.patient.last_name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Имя">
                    {medicalHistory.patient.first_name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Отчество">
                    {formatValue(medicalHistory.patient.patronymic)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Дата рождения">
                    {formatValue(medicalHistory.patient.birthdate, 'date')}
                  </Descriptions.Item>
                  <Descriptions.Item label="Полис">
                    {formatValue(medicalHistory.patient.police)}
                  </Descriptions.Item>
                  <Descriptions.Item label="СНИЛС">
                    {formatValue(medicalHistory.patient.snils)}
                  </Descriptions.Item>
                  <Descriptions.Item label="СМО">
                    {formatValue(medicalHistory.patient.smo?.name)}
                  </Descriptions.Item>
                </Descriptions>
              ) : (
                <Alert type="warning" message="Данные о пациенте не найдены" />
              )}
            </Card>
          </TabPane>

          <TabPane tab="Перемещения" key="movements" icon={<HistoryOutlined />}>
            <Card title="История перемещений">
              {movementItems.length > 0 ? (
                <Timeline items={movementItems} />
              ) : (
                <Alert type="info" message="Нет данных о перемещениях" />
              )}
            </Card>
          </TabPane>

          <TabPane tab="Документы" key="documents" icon={<MedicineBoxOutlined />}>
            <Card title="Сканы документов">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Alert
                  type="info"
                  message="Для смертельных случаев обязательно наличие скана заключения"
                  showIcon
                />
                
                <div style={{ marginTop: 16 }}>
                  <Upload
                    beforeUpload={handleUploadScan}
                    accept=".pdf,.jpg,.jpeg,.png"
                    showUploadList={false}
                  >
                    <Button icon={<UploadOutlined />}>
                      Загрузить скан
                    </Button>
                  </Upload>
                </div>
              </Space>
            </Card>
          </TabPane>

          <TabPane tab="Связанные ИБ" key="related">
            <Card title="Похожие истории болезни">
              <MedicalHistoryTable
                data={[]} // Здесь должны быть данные о связанных ИБ
                showActions={false}
                pagination={false}
              />
            </Card>
          </TabPane>
        </Tabs>
      </Space>
    </div>
  );
};

export default MedicalHistoryDetail;