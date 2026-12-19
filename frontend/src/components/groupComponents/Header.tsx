import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Drawer as AntDrawer } from "antd";

import { AppDispatch, RootState, signoutUser } from "../../store";
import NavMenuList from "./NavMenuList";

import Button from "../baseComponents/Button";
import Logo from "../baseComponents/Logo";
import ProfileLogo from "../baseComponents/ProfileLogo";
import { MenuIcon } from "../../icons";

const Header = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const [isLoading, setIsLoading] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    return (
        <nav className="sticky top-0 z-[100] border-b border-slate-200/70 bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/70">
            <div className="header-content page-container flex h-16 items-center justify-between">
                <Logo onClick={() => navigate('/')} />
                <div className="hidden md:block">
                    <NavMenuList
                        isLoading={isLoading}
                        userInfo={userInfo}
                        signout={() => {
                            setIsLoading(true);
                            dispatch(signoutUser(navigate));
                        }}
                    />
                </div>
                <button
                    type="button"
                    className="icon-btn md:hidden"
                    aria-label="Open menu"
                    onClick={() => setIsDrawerOpen(true)}
                >
                    <MenuIcon />
                </button>
                <AntDrawer
                    title={
                        <Logo
                            className="my-1"
                            onClick={() => {
                                setIsDrawerOpen(false);
                                navigate('/');
                            }}
                        />
                    }
                    placement={'right'}
                    closable={false}
                    onClose={() => setIsDrawerOpen(false)}
                    open={isDrawerOpen}
                    key={'right'}
                    className={'md:hidden'}
                    width={300}
                    footer={
                        <div className="flex items-center justify-between gap-3 py-2">
                            <div className="flex min-w-0 items-center gap-3" title={userInfo?.name || 'Guest User'}>
                                <ProfileLogo
                                    imageURL={userInfo?.picture || ''}
                                    name={userInfo?.name || 'Guest User'}
                                />
                                <div className="min-w-0">
                                    <p className='truncate text-sm font-semibold text-slate-900'>{userInfo?.name || 'Guest User'}</p>
                                    {userInfo?.email && <p className='truncate text-xs text-slate-500'>{userInfo.email}</p>}
                                </div>
                            </div>
                            {
                                userInfo?.name ?
                                    <Button
                                        className='btn-secondary h-9 flex-none px-4 text-sm'
                                        loading={isLoading}
                                        onClick={() => {
                                            setIsLoading(true);
                                            setIsDrawerOpen(false);
                                            dispatch(signoutUser(navigate));
                                        }}
                                    >
                                        Sign out
                                    </Button> :
                                    <Button
                                        className='btn-primary h-9 flex-none px-4 text-sm'
                                        onClick={() => {
                                            setIsDrawerOpen(false)
                                            navigate('/sign-in')
                                        }}
                                    >
                                        Sign in
                                    </Button>
                            }
                        </div>
                    }
                >
                    <NavMenuList
                        userInfo={userInfo}
                        onClick={() => setIsDrawerOpen(false)}
                    />
                </AntDrawer>
            </div>
        </nav>
    )
}

export default Header
