import {MaterialReactTable,useMaterialReactTable} from 'material-react-table';
import {useTheme} from '@mui/material/styles';
export default function DataTable({columns,data,loading=false,renderRowActions}){
 const theme=useTheme();
 const table=useMaterialReactTable({columns,data,enableRowActions:!!renderRowActions,renderRowActions,positionActionsColumn:'last',enableDensityToggle:false,enableFullScreenToggle:false,initialState:{density:'compact',pagination:{pageIndex:0,pageSize:10}},state:{isLoading:loading},mrtTheme:{baseBackgroundColor:theme.palette.background.paper,selectedRowBackgroundColor:'#252522',draggingBorderColor:'#C4452B'},muiTablePaperProps:{elevation:0,variant:'outlined',sx:{borderRadius:2,boxShadow:'none'}},muiTableContainerProps:{sx:{minHeight:180}},muiTableHeadCellProps:{sx:{fontSize:11,letterSpacing:'.5px',bgcolor:'#0F0F0E',color:'text.secondary'}},muiTableBodyCellProps:{sx:{fontSize:13}},getRowId:(row,index)=>String(row.id??index)});
 return <MaterialReactTable table={table}/>;
}
