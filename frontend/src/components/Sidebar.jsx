import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  BarChart3, 
  Heart, 
  Building2, 
  Settings,
  PlusCircle
} from 'lucide-react'
import { cn } from '../lib/utils'

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth)

  const getNavigationItems = () => {
    const baseItems = [
      {
        name: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard
      }
    ]

    if (user?.role === 'admin') {
      return [
        ...baseItems,
        {
          name: 'Users',
          href: '/admin/users',
          icon: Users
        },
        {
          name: 'Projects',
          href: '/admin/projects',
          icon: FileText
        },
        {
          name: 'Fund Allocation',
          href: '/forms/admin-allocation',
          icon: PlusCircle
        },
        {
          name: 'Analytics',
          href: '/analytics',
          icon: BarChart3
        }
      ]
    }

    if (user?.role === 'donor') {
      return [
        ...baseItems,
        {
          name: 'Make Donation',
          href: '/forms/donor',
          icon: Heart
        },
        {
          name: 'My Donations',
          href: '/donor/donations',
          icon: FileText
        }
      ]
    }

    if (user?.role === 'ngo') {
      return [
        ...baseItems,
        {
          name: 'Submit Project',
          href: '/forms/ngo-project',
          icon: Building2
        },
        {
          name: 'My Projects',
          href: '/ngo/projects',
          icon: FileText
        },
        {
          name: 'Impact Report',
          href: '/forms/ngo-impact-report',
          icon: PlusCircle
        }
      ]
    }

    return baseItems
  }

  const navigationItems = getNavigationItems()

  return (
    <div className="w-64 bg-white shadow-sm border-r h-screen">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-gray-900">Impact</span>
        </div>
      </div>
      
      <nav className="px-4 pb-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-gray-700 hover:bg-gray-100'
                    )
                  }
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

export default Sidebar
