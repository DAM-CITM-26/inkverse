
import { Outlet } from 'react-router-dom'
import BottomNavigation from '../components/navigation/BottomNavigation'
import OfflineBanner from '../components/molecules/OfflineBanner'

function MainLayout() {
  return (
    <>
      <OfflineBanner />
      <Outlet />
      <BottomNavigation />
    </>
  )
}

export default MainLayout
