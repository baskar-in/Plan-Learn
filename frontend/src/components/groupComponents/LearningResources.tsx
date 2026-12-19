import Divider from "../baseComponents/Divider"
import SafeLink from "../baseComponents/SafeLink"

type LearningResourcesProps = {
    learningResources: {
        [key: string]: {
            title?: string,
            author?: string,
            platform?: string,
            courseTitle?: string,
            link?: string,
            description: string,
        }[]
    }
}

const sectionMeta = (key: string) => {
    switch (key) {
        case 'books':
            return { title: 'Books', tone: 'bg-amber-50 text-amber-700', path: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5' };
        case 'onlineCourses':
            return { title: 'Online courses', tone: 'bg-violet-50 text-violet-700', path: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 3 9 3 12 0v-5' };
        case 'videosAndDocumentaries':
            return { title: 'Videos', tone: 'bg-rose-50 text-rose-700', path: 'M10 9l5 3-5 3V9ZM3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z' };
        default:
            return { title: 'Articles & journals', tone: 'bg-sky-50 text-sky-700', path: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 13h8M8 17h5' };
    }
}

const LearningResources = ({ learningResources }: LearningResourcesProps) => {
    return (
        <>
            {
                learningResources && Object.keys(learningResources).map((key, index) => {
                    const meta = sectionMeta(key);
                    if (Array.isArray(learningResources[key]) && learningResources[key].length > 0) {
                        return (
                            <div key={index} className="learning-resources mb-8 last:mb-0">
                                <Divider>{meta.title}</Divider>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {
                                        learningResources[key].map((resource, index) => (
                                            <div key={index} className="card relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft focus-within:ring-4 focus-within:ring-brand-100">
                                                <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${meta.tone}`} aria-hidden="true">
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                                                        <path d={meta.path} />
                                                    </svg>
                                                </div>
                                                <SafeLink url={resource?.link || ''}>
                                                    {resource?.title || resource?.courseTitle}
                                                </SafeLink>
                                                <p className='mt-2 flex-1 text-sm leading-relaxed text-slate-600'>{resource?.description}</p>
                                                {
                                                    (resource?.author || resource?.platform) &&
                                                    <span className="chip mt-4 w-fit">
                                                        {resource?.author || resource?.platform}
                                                    </span>
                                                }
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        )
                    }
                    return null
                })
            }
        </>
    )
}

export default LearningResources
