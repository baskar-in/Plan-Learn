import { NavLink, useNavigate } from "react-router-dom";
import { Popover as AntPopover } from "antd";

import { menuList } from "../../utilities/constants";

import Button from "../baseComponents/Button";
import ProfileLogo from "../baseComponents/ProfileLogo";

type NavMenuListProps = {
    isLoading?: boolean;
    userInfo: {
        id: string;
        name: string;
        email: string;
        picture?: string;
    } | null;
    onClick?: () => void;
    signout?: () => void;
}

const NavMenuList = ({
    isLoading = false,
    userInfo,
    onClick,
    signout,
}: NavMenuListProps) => {
    const navigate = useNavigate();
    return (
        <ul className={`flex flex-col items-stretch gap-1 md:flex-row md:items-center`}>
            {
                Array.isArray(menuList) &&
                    menuList.length > 0 ? menuList.map((menu, index) => {
                        if (menu.authRoute && !userInfo) {
                            return null
                        }
                        return (
                            <li
                                key={index}
                                className='max-md:w-full'
                                onClick={onClick}
                            >
                                <NavLink
                                    to={menu.path}
                                    className={`nav-link flex items-center max-md:rounded-lg max-md:py-3 max-md:text-base`}
                                >
                                    {menu.name}
                                </NavLink>
                            </li>
                        )
                    }) : ''
            }
            <li className='ms-3 hidden md:block'>
                <AntPopover
                    trigger="click"
                    arrow={false}
                    content={
                        <div className='flex min-w-[260px] flex-col'>
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                <ProfileLogo
                                    imageURL={userInfo?.picture || ''}
                                    name={userInfo?.name || 'Guest User'}
                                />
                                <div className="min-w-0">
                                    <p className='truncate text-sm font-semibold text-slate-900'>{userInfo?.name || 'Guest User'}</p>
                                    <p className='truncate text-xs text-slate-500'>{userInfo?.email || 'Not signed in'}</p>
                                </div>
                            </div>
                            <div className="pt-3">
                                {
                                    userInfo?.name ?
                                        <Button
                                            className='btn-secondary h-9 w-full text-sm'
                                            loading={isLoading}
                                            onClick={signout}
                                        >
                                            Sign out
                                        </Button> :
                                        <Button
                                            className='btn-primary h-9 w-full text-sm'
                                            onClick={()=>navigate('/sign-in')}
                                        >
                                            Sign in
                                        </Button>
                                }
                            </div>
                        </div>
                    }
                    placement="bottomRight"
                >
                    <button type="button" className="rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100" aria-label="Account menu">
                        <ProfileLogo
                            imageURL={userInfo?.picture || ''}
                            name={userInfo?.name || 'Guest User'}
                        />
                    </button>
                </AntPopover>
            </li>
        </ul>
    )
}

export default NavMenuList
