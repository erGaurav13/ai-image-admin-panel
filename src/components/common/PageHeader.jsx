import {Box,Stack,Typography} from '@mui/material';
export default function PageHeader({title,subtitle,action}){return <Stack direction={{xs:'column',sm:'row'}} alignItems={{sm:'center'}} justifyContent="space-between" gap={2} mb={3}><Box><Typography variant="h4">{title}</Typography><Typography color="text.secondary" mt={.7}>{subtitle}</Typography></Box>{action}</Stack>}
