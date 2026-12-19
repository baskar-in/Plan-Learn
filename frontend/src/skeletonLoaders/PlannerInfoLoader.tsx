import Skeleton from "react-loading-skeleton";

const PlannerInfoLoader = () => {
    return (
        <div className="surface overflow-hidden" aria-busy="true">
            <div className="border-b border-slate-100 p-5 sm:p-8">
                <div className="w-24"><Skeleton height={22} borderRadius={999} /></div>
                <div className="mt-3 w-[60%]"><Skeleton height={32} /></div>
                <div className="mt-6"><Skeleton height={8} borderRadius={999} /></div>
            </div>
            <div className="space-y-10 p-5 sm:p-8">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {
                        [1, 2, 3, 4, 5].map((_detail, index) => (
                            <div key={index} className="rounded-xl border border-slate-200 p-4">
                                <Skeleton count={2} />
                            </div>
                        ))
                    }
                </div>
                {
                    [1, 2].map((_section, index) => (
                        <div key={index}>
                            <div className="mb-4 w-40"><Skeleton height={22} /></div>
                            <div className="rounded-xl border border-slate-200 p-5">
                                <div className="mb-4 w-48"><Skeleton height={20} /></div>
                                {
                                    [1, 2].map((_list, i) => (
                                        <div key={i} className="mb-4 last:mb-0">
                                            <div className="mb-1 w-[30%]"><Skeleton /></div>
                                            <Skeleton count={2} />
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}

export default PlannerInfoLoader
