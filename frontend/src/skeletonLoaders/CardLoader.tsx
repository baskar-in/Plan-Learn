import Skeleton from "react-loading-skeleton";

const CardLoader = () => {
    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {
                [1, 2, 3].map((_card, index) => {
                    return (
                        <div key={index} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                            <div className="w-24"><Skeleton height={22} borderRadius={999} /></div>
                            <div className="mt-3 w-[80%]"><Skeleton height={22} /></div>
                            <div className="mt-3 w-[60%]"><Skeleton count={2} /></div>
                            <div className="mt-4 flex gap-1.5">
                                {[1, 2, 3].map((chip) => <div key={chip} className="w-10"><Skeleton height={20} /></div>)}
                            </div>
                            <div className="mt-5 border-t border-slate-100 pt-4 w-[40%]"><Skeleton /></div>
                        </div>
                    )
                })
            }
        </div>
    )
}

export default CardLoader
