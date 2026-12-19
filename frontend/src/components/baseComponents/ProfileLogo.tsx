import { useState } from 'react';

import { profileName } from '../../utilities/commonFunction';

type ProfileLogoProps = {
    imageURL?: string;
    name: string;
}

const ProfileLogo = ({
    imageURL = '',
    name = "Guest User",
}: ProfileLogoProps) => {
    const [imgError, setImgError] = useState(false);
    return (
        <>
            {
                imageURL && !imgError ?
                    <img
                        className="h-10 w-10 cursor-pointer rounded-full object-cover object-center ring-2 ring-white shadow-sm"
                        src={imageURL}
                        alt="user"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                    /> :
                    <div className="profile-picture-name flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-semibold text-white ring-2 ring-white shadow-sm">{profileName(name)}</div>
            }
        </>
    );
};

export default ProfileLogo;
