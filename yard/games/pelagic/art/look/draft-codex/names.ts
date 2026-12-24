export const ids = ["maren","carmine","squid","gulper","isopod","hollis","bosun","whisk","broadbill","glim","agnes","whale"] as const
export type Id=typeof ids[number]
export const poses=["idle","attack","hit","recover","defeat"] as const
export const whalePoses=["sink","rest"] as const
export type Pose=typeof poses[number]|typeof whalePoses[number]
