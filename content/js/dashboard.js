/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.9010989010989, "KoPercent": 1.098901098901099};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8355345911949685, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4827586206896552, 500, 1500, "see books"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/90d6edb5-98aa-47b5-83bf-cb6885fe5d85"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5625, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9782608695652174, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/94019b2f-eada-4a25-9d97-e4ee950d679a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/06266412-84e6-46fb-8eb1-48885e28b74b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4e1cfa16-124e-4b14-9db4-13dac7e0a2cc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e6dc7509-e8ef-4152-be57-107888238d7a"], "isController": false}, {"data": [0.84375, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e8afd1b0-42a6-4de9-800a-f93b799eb59c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9d92eb8f-da2b-4902-afd6-fd81168b2ac5"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.78125, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/18d45dcb-98bc-4982-a917-cc18f7677098"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e8f866b3-9abc-4e48-b2e0-a34b4b3c3847"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4e1cfa16-124e-4b14-9db4-13dac7e0a2cc"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cd1624b3-ce16-4d21-a32a-8a81bf81c054"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=06266412-84e6-46fb-8eb1-48885e28b74b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c1cc736f-7e43-4dc5-8d44-d7e727d162ca"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/3253c5cd-9c31-4ffe-8b4a-9da258771de0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c851b81d-e078-4819-a68e-b2bf8c8fccf2"], "isController": false}, {"data": [0.9782608695652174, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/98e51e42-4a4c-4fb0-bf96-b49e4fc73bf5"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e8afd1b0-42a6-4de9-800a-f93b799eb59c"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94019b2f-eada-4a25-9d97-e4ee950d679a"], "isController": false}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e8f866b3-9abc-4e48-b2e0-a34b4b3c3847"], "isController": false}, {"data": [0.4609375, 500, 1500, "addBook"], "isController": true}, {"data": [0.9913793103448276, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=90d6edb5-98aa-47b5-83bf-cb6885fe5d85"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3515dcd9-83e1-4e03-9128-cf2b31ee5fba"], "isController": false}, {"data": [0.8362068965517241, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5ef33f0c-c4e3-4c29-b71b-081cff75acb7"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9758064516129032, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/cd1624b3-ce16-4d21-a32a-8a81bf81c054"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6b5a6d55-00e3-4caa-91b7-453c3d170cf6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9d92eb8f-da2b-4902-afd6-fd81168b2ac5"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3253c5cd-9c31-4ffe-8b4a-9da258771de0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f18fd8a9-0be3-4b48-b93e-5dfd1ee2990a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c851b81d-e078-4819-a68e-b2bf8c8fccf2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c1cc736f-7e43-4dc5-8d44-d7e727d162ca"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=98e51e42-4a4c-4fb0-bf96-b49e4fc73bf5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1365, 15, 1.098901098901099, 261.29084249084264, 77, 2337, 88.0, 646.4000000000001, 804.0, 1162.4599999999984, 5.385486410030814, 739.8471891348798, 3.9290208796097197], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1173.0172413793105, 943, 1581, 1146.5, 1394.2, 1462.1999999999998, 1581.0, 0.25304637292927357, 304.50161368190106, 1.2442270387684495], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/90d6edb5-98aa-47b5-83bf-cb6885fe5d85", 3, 0, 0.0, 819.0, 215, 1499, 743.0, 1499.0, 1499.0, 1499.0, 0.025246574881341098, 0.029840596807991383, 0.016190023605547513], "isController": false}, {"data": ["deleteBook", 16, 2, 12.5, 542.1875, 84, 1156, 533.5, 892.8000000000003, 1156.0, 1156.0, 0.0826467625713474, 0.016111679666313695, 0.055679624344637], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, 12.5, 542.1875, 84, 1156, 533.5, 892.8000000000003, 1156.0, 1156.0, 0.08472960664280116, 0.016517722388739435, 0.05708284900654536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 23, 0, 0.0, 115.34782608695653, 77, 247, 81.0, 242.4, 246.39999999999998, 247.0, 0.16315875346712352, 0.05431235679272453, 0.09245570328516603], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 23, 0, 0.0, 96.6086956521739, 80, 245, 82.0, 183.4000000000002, 244.6, 245.0, 0.16332675292212867, 0.12137857321654287, 0.08198237402536536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 23, 0, 0.0, 125.78260869565216, 78, 395, 81.0, 291.60000000000014, 380.7999999999998, 395.0, 0.163332552177649, 2.130161064537662, 0.09557090274966801], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 23, 0, 0.0, 135.82608695652178, 78, 716, 81.0, 241.8, 621.3999999999987, 716.0, 0.16314833730564068, 6.424720841224747, 0.09530378841079333], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94019b2f-eada-4a25-9d97-e4ee950d679a", 3, 0, 0.0, 273.0, 180, 457, 182.0, 457.0, 457.0, 457.0, 0.07515594859333116, 0.03532721021118822, 0.04819570922163489], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/06266412-84e6-46fb-8eb1-48885e28b74b", 3, 0, 0.0, 364.3333333333333, 179, 480, 434.0, 480.0, 480.0, 480.0, 0.027592550011496898, 0.027673387560358705, 0.017694441250862267], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4e1cfa16-124e-4b14-9db4-13dac7e0a2cc", 3, 0, 0.0, 274.3333333333333, 188, 444, 191.0, 444.0, 444.0, 444.0, 0.024545900834560628, 0.029012423805432827, 0.01574069812632957], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e6dc7509-e8ef-4152-be57-107888238d7a", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.7159998598654709, 1.3378468329596411], "isController": false}, {"data": ["goToProfile", 16, 2, 12.5, 252.74999999999997, 81, 834, 200.5, 554.0000000000002, 834.0, 834.0, 0.08225713580653121, 0.17833089989306572, 0.053167911876902195], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e8afd1b0-42a6-4de9-800a-f93b799eb59c", 3, 0, 0.0, 254.0, 175, 404, 183.0, 404.0, 404.0, 404.0, 0.036094133500168435, 0.030090193975889117, 0.023146303058376245], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 107.47368421052632, 79, 241, 82.0, 240.0, 241.0, 241.0, 0.10350895352447988, 0.07692413440637615, 0.051956642687092436], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 101.89473684210525, 78, 324, 81.0, 238.0, 324.0, 324.0, 0.10350951742773401, 0.03587932697022195, 0.058575235756545614], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9d92eb8f-da2b-4902-afd6-fd81168b2ac5", 1, 0, 0.0, 411.0, 411, 411, 411.0, 411.0, 411.0, 411.0, 2.4330900243309004, 0.43957192822384433, 1.6775015206812653], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 3, 0, 0.0, 551.3333333333334, 540, 558, 556.0, 558.0, 558.0, 558.0, 0.2390628735357399, 70.2924224539804, 0.13634054506335166], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 3, 0, 0.0, 678.0, 555, 765, 714.0, 765.0, 765.0, 765.0, 0.23485204321277597, 211.32028130871302, 0.13370970819633632], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 3, 0, 0.0, 135.0, 81, 242, 82.0, 242.0, 242.0, 242.0, 0.24813895781637718, 0.43908964019851116, 0.13739725496277916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 18, 0, 0.0, 82.22222222222224, 79, 88, 82.0, 86.2, 88.0, 88.0, 0.12953274659796632, 0.09626408218852771, 0.06501936694468231], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 18, 0, 0.0, 117.66666666666666, 78, 246, 81.5, 244.2, 246.0, 246.0, 0.12953367875647667, 0.056277435952792165, 0.07266592004893493], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 18, 0, 0.0, 168.94444444444449, 77, 716, 81.0, 708.8, 716.0, 716.0, 0.12953274659796632, 12.98145534088701, 0.07491422953202696], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 18, 0, 0.0, 151.5555555555556, 78, 539, 82.0, 407.6000000000002, 539.0, 539.0, 0.12953274659796632, 4.26291481962565, 0.07504072635487655], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 3, 0, 0.0, 82.0, 81, 83, 82.0, 83.0, 83.0, 83.0, 0.24811843519973534, 0.18439270428417834, 0.1393243166404764], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 462.4375, 79, 797, 629.0, 745.9000000000001, 797.0, 797.0, 0.07815171201094125, 43.95855402542373, 0.04174705709959459], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 121.78947368421053, 79, 536, 81.0, 242.0, 536.0, 536.0, 0.10350895352447988, 4.928406236210156, 0.06038376965989137], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 369.87500000000006, 78, 637, 400.5, 636.3, 637.0, 637.0, 0.07815171201094125, 14.369898005910224, 0.04182337713085527], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 148.68421052631578, 79, 561, 83.0, 243.0, 561.0, 561.0, 0.1035083896273698, 1.6282674091577685, 0.06048452311233384], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/18d45dcb-98bc-4982-a917-cc18f7677098", 1, 0, 0.0, 289.0, 289, 289, 289.0, 289.0, 289.0, 289.0, 3.4602076124567476, 1.1049686418685123, 2.064635596885813], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 385.7142857142858, 83, 607, 410.0, 578.0, 607.0, 607.0, 0.07675733169584359, 0.015120166344103118, 0.052138873887704024], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 18, 0, 0.0, 280.50000000000006, 162, 796, 169.5, 790.6, 796.0, 796.0, 0.12945728628759656, 17.386776567511976, 0.28747215319831415], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 501.04761904761904, 92, 1224, 475.0, 946.6, 1197.7999999999997, 1224.0, 0.0940249389957241, 0.05775555334795943, 0.04251322925294947], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 81.625, 80, 84, 81.5, 83.3, 84.0, 84.0, 0.078150185118251, 0.05807840905760645, 0.039227729639434585], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 131.25, 77, 248, 82.5, 244.5, 248.0, 248.0, 0.07815056683583008, 0.09427293719136631, 0.04046810357880752], "isController": false}, {"data": ["login", 21, 0, 0.0, 1983.8571428571433, 1255, 3128, 1864.0, 3027.2000000000003, 3123.5, 3128.0, 0.09424859188115702, 16.240197340001796, 0.16452743166977088], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e8f866b3-9abc-4e48-b2e0-a34b4b3c3847", 1, 0, 0.0, 407.0, 407, 407, 407.0, 407.0, 407.0, 407.0, 2.457002457002457, 0.44389204545454547, 1.6939880221130221], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 85.57894736842105, 82, 104, 84.0, 95.0, 104.0, 104.0, 0.09877518767285658, 0.07996545955156065, 0.03511149249308574], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4e1cfa16-124e-4b14-9db4-13dac7e0a2cc", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 0.441721424205379, 1.6857044621026895], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cd1624b3-ce16-4d21-a32a-8a81bf81c054", 1, 0, 0.0, 545.0, 545, 545, 545.0, 545.0, 545.0, 545.0, 1.834862385321101, 0.33149369266055045, 1.265051605504587], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=06266412-84e6-46fb-8eb1-48885e28b74b", 1, 0, 0.0, 549.0, 549, 549, 549.0, 549.0, 549.0, 549.0, 1.8214936247723132, 0.3290784380692167, 1.2558344717668488], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c1cc736f-7e43-4dc5-8d44-d7e727d162ca", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 0.441721424205379, 1.6857044621026895], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 557.1875, 162, 881, 714.0, 830.6, 881.0, 881.0, 0.0781188969611749, 58.45625044247031, 0.16319907258222013], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3253c5cd-9c31-4ffe-8b4a-9da258771de0", 3, 0, 0.0, 570.6666666666666, 192, 834, 686.0, 834.0, 834.0, 834.0, 0.0799914675767918, 0.036194055967363484, 0.05129661169475256], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c851b81d-e078-4819-a68e-b2bf8c8fccf2", 3, 0, 0.0, 577.3333333333333, 177, 1376, 179.0, 1376.0, 1376.0, 1376.0, 0.01886199308393587, 0.026002780179188934, 0.012095744262810437], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 23, 0, 0.0, 266.04347826086956, 161, 797, 169.0, 486.6, 734.9999999999991, 797.0, 0.16304771626861755, 8.722651293216506, 0.3648843402415942], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 3, 50.0, 420.83333333333337, 81, 848, 359.5, 848.0, 848.0, 848.0, 0.1503457953292573, 89.9530345576075, 0.2188872296907888], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/98e51e42-4a4c-4fb0-bf96-b49e4fc73bf5", 3, 0, 0.0, 589.6666666666666, 288, 1086, 395.0, 1086.0, 1086.0, 1086.0, 0.027944409255188346, 0.028026277641678157, 0.01792008015388055], "isController": false}, {"data": ["register", 23, 5, 21.73913043478261, 713.7826086956524, 99, 1730, 702.0, 1137.8000000000002, 1622.5999999999985, 1730.0, 0.09042906626091538, 0.028627679944012614, 0.04079905137943643], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 95.26666666666665, 81, 235, 85.0, 150.40000000000003, 235.0, 235.0, 0.07002016580775262, 0.05436135919644858, 0.02488998081447457], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 270.2105263157895, 162, 641, 167.0, 564.0, 641.0, 641.0, 0.10346217096306945, 6.666471398835778, 0.23129559652748283], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 279.9333333333333, 162, 624, 320.0, 537.0, 624.0, 624.0, 0.07329372214838559, 5.951669737877218, 0.16358910653731137], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 99.11111111111111, 80, 235, 82.0, 235.0, 235.0, 235.0, 0.053601419842054486, 0.039834648925589314, 0.026905400194156253], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 116.77777777777777, 80, 245, 81.0, 245.0, 245.0, 245.0, 0.053602377563235916, 0.014342823683912737, 0.030570105954032985], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 98.44444444444444, 78, 239, 81.0, 239.0, 239.0, 239.0, 0.05355166545679571, 0.014433847330151966, 0.031482522075186536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 133.77777777777777, 79, 245, 81.0, 245.0, 245.0, 245.0, 0.053602377563235916, 0.01444751582759093, 0.031564681318975836], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 83.5, 83, 84, 83.5, 84.0, 84.0, 84.0, 0.7125044531528322, 0.21013314926968293, 0.4404446473102957], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 776.3275862068965, 618, 1237, 647.5, 1058.1, 1125.6, 1237.0, 0.255993785530172, 306.25756533358634, 0.5054877288496169], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, 21.73913043478261, 713.7826086956524, 99, 1730, 702.0, 1137.8000000000002, 1622.5999999999985, 1730.0, 0.09289026025427699, 0.029406835107671926, 0.041909472888160125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 80.14285714285714, 78, 82, 81.0, 82.0, 82.0, 82.0, 0.06350070304349799, 0.017115423867192815, 0.037393480405497344], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 104.14285714285714, 79, 240, 81.0, 240.0, 240.0, 240.0, 0.06349897494511875, 0.017114958090676535, 0.0373304520673452], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e8afd1b0-42a6-4de9-800a-f93b799eb59c", 1, 0, 0.0, 527.0, 527, 527, 527.0, 527.0, 527.0, 527.0, 1.8975332068311195, 0.34281605787476277, 1.3082601992409866], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 166.33333333333334, 78, 732, 80.0, 727.8, 732.0, 732.0, 0.07512433076742007, 9.030482558008504, 0.04330409014418863], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 166.8, 79, 402, 82.0, 396.0, 402.0, 402.0, 0.07512357828628093, 2.9627252455288953, 0.04337701925918135], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 92.46666666666665, 80, 239, 82.0, 145.40000000000006, 239.0, 239.0, 0.07512320205136423, 0.05582886402450018, 0.03770832602968869], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 81.85714285714286, 80, 86, 81.0, 86.0, 86.0, 86.0, 0.06349955096746102, 0.016991090786215156, 0.036214587661130115], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 102.86666666666666, 78, 246, 81.0, 245.4, 246.0, 246.0, 0.07512470701364266, 0.03514623337239818, 0.04200331925997155], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 82.14285714285714, 80, 83, 82.0, 83.0, 83.0, 83.0, 0.0634978229317852, 0.04718930004989115, 0.031872930651306246], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 566.8461538461538, 81, 1376, 457.0, 1150.3999999999999, 1376.0, 1376.0, 0.07355895184152006, 0.013781251945068436, 0.050063409231082615], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 83.99999999999999, 81, 90, 84.0, 90.0, 90.0, 90.0, 0.06193210471834164, 0.04874734023728843, 0.022014927849098004], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94019b2f-eada-4a25-9d97-e4ee950d679a", 1, 0, 0.0, 192.0, 192, 192, 192.0, 192.0, 192.0, 192.0, 5.208333333333333, 0.9409586588541666, 3.590901692708333], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1072.904761904762, 784, 2337, 887.0, 1928.2000000000007, 2312.2, 2337.0, 0.09438414346389806, 0.04885116800377536, 0.04341301911278905], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 187.71428571428572, 163, 322, 166.0, 322.0, 322.0, 322.0, 0.06345062634832581, 0.09833607813944635, 0.14270194578143977], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e8f866b3-9abc-4e48-b2e0-a34b4b3c3847", 3, 0, 0.0, 310.0, 175, 445, 310.0, 445.0, 445.0, 445.0, 0.023985800406159552, 0.028772029458560534, 0.015381519140668725], "isController": false}, {"data": ["addBook", 64, 3, 4.6875, 824.4531250000001, 417, 1964, 706.0, 1269.0, 1413.75, 1964.0, 0.30016509079993997, 96.52343090457563, 1.091954945337123], "isController": true}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 163.34482758620686, 79, 525, 83.5, 326.2, 332.65, 525.0, 0.2566326259712218, 0.19072014488681618, 0.12405581040601052], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=90d6edb5-98aa-47b5-83bf-cb6885fe5d85", 1, 0, 0.0, 423.0, 423, 423, 423.0, 423.0, 423.0, 423.0, 2.3640661938534278, 0.4271018026004728, 1.6299128250591017], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3515dcd9-83e1-4e03-9128-cf2b31ee5fba", 2, 0, 0.0, 267.5, 196, 339, 267.5, 339.0, 339.0, 339.0, 0.03139766715333051, 0.03572097874377934, 0.01951622572567858], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 460.87931034482773, 384, 724, 403.5, 568.1, 649.55, 724.0, 0.25662581301712317, 75.45650980598204, 0.12906473994513518], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 130.8448275862069, 78, 335, 84.0, 245.1, 247.34999999999997, 335.0, 0.2569771511867471, 0.45472909956092356, 0.12497521610449223], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5ef33f0c-c4e3-4c29-b71b-081cff75acb7", 1, 0, 0.0, 183.0, 183, 183, 183.0, 183.0, 183.0, 183.0, 5.46448087431694, 1.7450051229508197, 3.2605447404371586], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 609.0517241379312, 535, 825, 561.0, 735.3000000000001, 804.1, 825.0, 0.25662808396162967, 230.9144010527282, 0.1288152687073024], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 83.93333333333335, 81, 90, 84.0, 87.0, 90.0, 90.0, 0.0752630443399682, 0.0562267860547614, 0.02675366029272307], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 186, 3, 1.6129032258064515, 146.7096774193549, 80, 1204, 84.5, 246.20000000000005, 300.6, 1118.7399999999996, 0.7627608662666957, 1.5940630433645957, 0.36941423758770725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 119.77777777777777, 80, 246, 85.0, 246.0, 246.0, 246.0, 0.05507854812947131, 0.04265360221354565, 0.019578702655398003], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 23, 0, 0.0, 83.21739130434783, 81, 86, 83.0, 85.6, 86.0, 86.0, 0.17177254327921254, 0.13939744479006408, 0.06105977124378258], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cd1624b3-ce16-4d21-a32a-8a81bf81c054", 3, 0, 0.0, 388.6666666666667, 210, 622, 334.0, 622.0, 622.0, 622.0, 0.05224023542932767, 0.03358543781670643, 0.03350041139185401], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6b5a6d55-00e3-4caa-91b7-453c3d170cf6", 1, 0, 0.0, 200.0, 200, 200, 200.0, 200.0, 200.0, 200.0, 5.0, 1.5966796875, 2.9833984375], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 252.22222222222223, 164, 478, 168.0, 478.0, 478.0, 478.0, 0.05352523119926254, 0.08295365421213832, 0.12037949946474769], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9d92eb8f-da2b-4902-afd6-fd81168b2ac5", 3, 0, 0.0, 274.6666666666667, 195, 424, 205.0, 424.0, 424.0, 424.0, 0.023371402751593152, 0.027624206833019117, 0.014987520644739098], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 304.6666666666667, 162, 972, 165.0, 873.6, 972.0, 972.0, 0.07509273953332365, 12.079131594706963, 0.16632357367598985], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3253c5cd-9c31-4ffe-8b4a-9da258771de0", 1, 0, 0.0, 298.0, 298, 298, 298.0, 298.0, 298.0, 298.0, 3.3557046979865772, 0.6062552432885906, 2.3136010906040267], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f18fd8a9-0be3-4b48-b93e-5dfd1ee2990a", 2, 0, 0.0, 196.5, 188, 205, 196.5, 205.0, 205.0, 205.0, 0.01508227380359863, 0.025510252175617996, 0.0093748703867095], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 18, 0, 0.0, 93.05555555555556, 82, 244, 84.0, 104.50000000000023, 244.0, 244.0, 0.12886321170077963, 0.10684069016988468, 0.04580684478426151], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c851b81d-e078-4819-a68e-b2bf8c8fccf2", 1, 0, 0.0, 607.0, 607, 607, 607.0, 607.0, 607.0, 607.0, 1.6474464579901154, 0.2976343698517298, 1.1358371087314663], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c1cc736f-7e43-4dc5-8d44-d7e727d162ca", 3, 0, 0.0, 454.33333333333337, 273, 812, 278.0, 812.0, 812.0, 812.0, 0.020887292171442893, 0.024688072224775117, 0.013394520044838055], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=98e51e42-4a4c-4fb0-bf96-b49e4fc73bf5", 1, 0, 0.0, 456.0, 456, 456, 456.0, 456.0, 456.0, 456.0, 2.1929824561403506, 0.3961931195175438, 1.5119586074561402], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 84.12500000000001, 80, 90, 84.0, 87.9, 90.0, 90.0, 0.07694194249551572, 0.059735199496030275, 0.027350456121452853], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 91.39999999999999, 79, 236, 81.0, 144.80000000000007, 236.0, 236.0, 0.07332345910750686, 0.054491359746887416, 0.03680493943482278], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 134.46666666666667, 79, 251, 81.0, 246.8, 251.0, 251.0, 0.07332453438920662, 0.026962042332697854, 0.041407357505988174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 164.66666666666669, 79, 539, 82.0, 360.8000000000001, 539.0, 539.0, 0.07332453438920662, 4.416948698795034, 0.04268671787163318], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 165.53333333333333, 78, 544, 82.0, 368.80000000000007, 544.0, 544.0, 0.07332381753123594, 1.4557546517851905, 0.0427579058351094], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 5, 33.333333333333336, 0.3663003663003663], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 13.333333333333334, 0.14652014652014653], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 6.666666666666667, 0.07326007326007326], "isController": false}, {"data": ["401/Unauthorized", 7, 46.666666666666664, 0.5128205128205128], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1365, 15, "401/Unauthorized", 7, "406/Not Acceptable", 5, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, "406/Not Acceptable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 186, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
