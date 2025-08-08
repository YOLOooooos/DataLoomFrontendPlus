import { Drawer } from 'antd';
import { API_ENDPOINTS } from '@/config/api';

interface AssistantDrawerProps {
  openState: boolean; // 添加一个属性来接收传递的值
  onClose: any;
}
const AssistantDrawer: React.FC<AssistantDrawerProps> = ({ openState, onClose }) => {
  return (
    <>
      <Drawer placement="right" onClose={onClose} open={openState} size={'large'}>
        <iframe
          src={API_ENDPOINTS.CHAT_IFRAME}
          style={{
            width: '100%',
            height: '100%',
          }}
          frameBorder="0"
          allow="microphone"
        ></iframe>
      </Drawer>
    </>
  );
};

export default AssistantDrawer;
