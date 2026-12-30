import { Outlet } from 'react-router-dom';
import DemoRoleBar from '../components/DemoRoleBar';

export default function RootShell() {
  return (
    <>
      <Outlet />
      <DemoRoleBar />
    </>
  );
}
