import Skeleton from "react-loading-skeleton";

const CardLoader = () => {
    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {
                [1, 2, 3].map((_card, index) => {
                    return (
                        <div key={index} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                            <div className="flex h-8 items-center"><div className="w-24"><Skeleton height={22} borderRadius={999} /></div></div>
                            <div className="mt-3 min-h-[2.75em] text-lg leading-snug"><Skeleton width="90%" /><Skeleton width="60%" /></div>
                            <div className="mt-4 rounded-xl bg-slate-50 p-3"><Skeleton count={2} /></div>
                            <div className="mt-4 flex gap-1.5">
                                {[1, 2, 3].map((chip) => <div key={chip} className="w-10"><Skeleton height={20} /></div>)}
                            </div>
                            <div className="mt-auto pt-5"><div className="w-[40%] border-t border-slate-100 pt-4"><Skeleton /></div></div>
                        </div>
                    )
                })
            }
        </div>
    )
}

export default CardLoader
