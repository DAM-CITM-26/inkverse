
import { Outlet } from 'react-router-dom'
import BottomNavigation from '../components/navigation/BottomNavigation'
import OfflineBanner from '../components/molecules/OfflineBanner'
import styles from './MainLayout.module.css'

function MainLayout() {
  return (
    <div className={styles.layout}>
      <OfflineBanner />
      <Outlet />
      <BottomNavigation />
    </div>
  )
}

export default MainLayout
