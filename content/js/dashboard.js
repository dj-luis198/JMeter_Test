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

    var data = {"OkPercent": 97.87395596051633, "KoPercent": 2.126044039483675};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7425421530479897, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e047bbc2-4214-4630-97b9-d555702c8759"], "isController": false}, {"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fbc16b44-c43e-4014-9bad-8b6c6b2f235e"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d097fade-2db7-4890-b0bf-62eaa95c0f00"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5f1b46ca-b3be-463c-ac3b-4bb4752c9002"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/74295e69-d068-4fd6-8e1a-a8082a7e3bd8"], "isController": false}, {"data": [0.78125, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6d7731ad-2d05-44ac-b05e-740e5f4eb577"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a23808b7-7bfa-4736-8d55-98a8232f152b"], "isController": false}, {"data": [0.020833333333333332, 500, 1500, "login"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e2323003-9677-447c-ac76-522b6d84313a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/09b5efa2-db80-4a7a-898c-de89eb04e9dd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5f1b46ca-b3be-463c-ac3b-4bb4752c9002"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e047bbc2-4214-4630-97b9-d555702c8759"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=43d4fd6b-5351-4209-bbf1-2388851ed724"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=59264793-8b27-4c3c-bd91-745ee91a6bae"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.34615384615384615, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d9d2157d-afab-4f96-be88-c5a1e1025609"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e61b5e04-a195-4527-b2dd-d8babc495eb6"], "isController": false}, {"data": [0.32, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e61b5e04-a195-4527-b2dd-d8babc495eb6"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8055555555555556, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=74295e69-d068-4fd6-8e1a-a8082a7e3bd8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.33035714285714285, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fbc16b44-c43e-4014-9bad-8b6c6b2f235e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.3541666666666667, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/98b41189-bbee-4c34-ac24-f78b13ea8327"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.25, 500, 1500, "addBook"], "isController": true}, {"data": [0.9107142857142857, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d097fade-2db7-4890-b0bf-62eaa95c0f00"], "isController": false}, {"data": [0.49107142857142855, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9821428571428571, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4732142857142857, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9047619047619048, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/59264793-8b27-4c3c-bd91-745ee91a6bae"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6d7731ad-2d05-44ac-b05e-740e5f4eb577"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=98b41189-bbee-4c34-ac24-f78b13ea8327"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a23808b7-7bfa-4736-8d55-98a8232f152b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/43d4fd6b-5351-4209-bbf1-2388851ed724"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e2323003-9677-447c-ac76-522b6d84313a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d9d2157d-afab-4f96-be88-c5a1e1025609"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=09b5efa2-db80-4a7a-898c-de89eb04e9dd"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/8682b9ba-20af-4320-a110-45428b4448f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1317, 28, 2.126044039483675, 416.10326499620385, 125, 2656, 139.0, 1028.8000000000002, 1269.1, 1897.239999999998, 5.243711130045629, 755.977488056572, 3.8356901146389926], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e047bbc2-4214-4630-97b9-d555702c8759", 1, 0, 0.0, 717.0, 717, 717, 717.0, 717.0, 717.0, 717.0, 1.3947001394700138, 0.2519721931659693, 0.9615803695955369], "isController": false}, {"data": ["see books", 56, 0, 0.0, 1942.946428571429, 1513, 3175, 2027.5, 2349.4000000000005, 2649.5, 3175.0, 0.25196283548176646, 303.1963830256912, 1.2388992936041934], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/fbc16b44-c43e-4014-9bad-8b6c6b2f235e", 3, 0, 0.0, 354.0, 228, 549, 285.0, 549.0, 549.0, 549.0, 0.020096328400801174, 0.023753179825295918, 0.01288729392889919], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d097fade-2db7-4890-b0bf-62eaa95c0f00", 3, 0, 0.0, 422.3333333333333, 263, 505, 499.0, 505.0, 505.0, 505.0, 0.046597598670415186, 0.029533048376073685, 0.02988192362653578], "isController": false}, {"data": ["deleteBook", 16, 2, 12.5, 564.5624999999999, 129, 1381, 526.5, 1060.4000000000003, 1381.0, 1381.0, 0.089228452722862, 0.017394755737110672, 0.060113748849789476], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, 12.5, 564.5624999999999, 129, 1381, 526.5, 1060.4000000000003, 1381.0, 1381.0, 0.09072249123960945, 0.017686013001667025, 0.061120291644458556], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5f1b46ca-b3be-463c-ac3b-4bb4752c9002", 1, 0, 0.0, 486.0, 486, 486, 486.0, 486.0, 486.0, 486.0, 2.05761316872428, 0.37173675411522633, 1.418627829218107], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 175.25, 126, 388, 128.0, 383.8, 388.0, 388.0, 0.08558666987616678, 0.04700371432774345, 0.04746340835539865], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 145.5625, 128, 383, 130.0, 208.70000000000016, 383.0, 383.0, 0.08558621206123693, 0.06360459704941535, 0.042960266601050574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 351.0625, 126, 1149, 129.0, 1053.1000000000001, 1149.0, 1149.0, 0.08558712769599451, 4.73726632373866, 0.04902036171259843], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 342.31249999999994, 126, 1156, 129.0, 1144.8, 1156.0, 1156.0, 0.08558621206123693, 14.458234889687397, 0.04893625699399827], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/74295e69-d068-4fd6-8e1a-a8082a7e3bd8", 3, 0, 0.0, 596.0, 237, 1238, 313.0, 1238.0, 1238.0, 1238.0, 0.08149295085975064, 0.03782843356966289, 0.052259476951077063], "isController": false}, {"data": ["goToProfile", 16, 2, 12.5, 388.5625, 127, 2117, 251.5, 1062.100000000001, 2117.0, 2117.0, 0.08958466310567631, 0.16686127709936058, 0.05790414930963819], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 129.49999999999997, 127, 142, 129.0, 133.0, 142.0, 142.0, 0.0955571245799468, 0.07101462090365188, 0.04796519729891861], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 142.0, 125, 381, 128.0, 155.10000000000036, 381.0, 381.0, 0.09556067572015586, 0.025569946432932332, 0.054499447871651396], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 9, 0, 0.0, 875.5555555555555, 633, 1052, 892.0, 1052.0, 1052.0, 1052.0, 0.0823466978974143, 24.212663349543433, 0.0469633511446191], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 9, 0, 0.0, 1066.888888888889, 882, 1271, 1126.0, 1271.0, 1271.0, 1271.0, 0.08198513336248361, 73.77036711405499, 0.04667708276399213], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 9, 0, 0.0, 270.44444444444446, 126, 389, 380.0, 389.0, 389.0, 389.0, 0.08253776102566925, 0.1460531474399538, 0.04570206103667428], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 151.7857142857143, 127, 454, 128.5, 292.5, 454.0, 454.0, 0.07828532765205527, 0.05817884213204498, 0.039295564856598054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 218.35714285714286, 126, 386, 128.0, 385.5, 386.0, 386.0, 0.07828532765205527, 0.029346076367337125, 0.04417747633266791], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 244.64285714285714, 126, 1262, 127.5, 821.5, 1262.0, 1262.0, 0.07828576541111211, 5.051141093666122, 0.045542918772926544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 244.78571428571433, 126, 998, 129.0, 690.5, 998.0, 998.0, 0.07828620317506473, 1.6637893283323362, 0.045619624813371284], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 9, 0, 0.0, 128.66666666666666, 126, 131, 129.0, 131.0, 131.0, 131.0, 0.08272895237569974, 0.06148118433389405, 0.04645424571877672], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 142.05555555555551, 126, 381, 128.0, 156.00000000000034, 381.0, 381.0, 0.09555915377060495, 0.025756178164733363, 0.05617833063467204], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 882.0, 125, 1495, 971.0, 1438.0, 1495.0, 1495.0, 0.06801233938157351, 43.717825077728385, 0.0358089521241711], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 157.77777777777777, 125, 404, 128.0, 388.70000000000005, 404.0, 404.0, 0.09555864646486097, 0.025756041429982054, 0.05627135138506949], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 745.6428571428572, 128, 1151, 878.5, 1143.0, 1151.0, 1151.0, 0.06801200897758518, 14.28937242525966, 0.03587519614177589], "isController": false}, {"data": ["deleteBooks", 16, 2, 12.5, 666.3125000000001, 127, 1456, 633.5, 1183.0000000000002, 1456.0, 1456.0, 0.09091735612328393, 0.017724001187607964, 0.06187307866056005], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 471.0, 256, 1390, 383.5, 1113.0, 1390.0, 1390.0, 0.07822933488301921, 6.797543136144188, 0.174509914171244], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 470.16666666666663, 162, 1126, 391.0, 912.5, 1083.75, 1126.0, 0.10438549563538146, 0.06411960620571772, 0.0471977387492008], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 151.57142857142858, 126, 459, 128.0, 294.5, 459.0, 459.0, 0.06809769100186296, 0.05060775669181417, 0.03418184880366949], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6d7731ad-2d05-44ac-b05e-740e5f4eb577", 3, 0, 0.0, 495.66666666666663, 254, 880, 353.0, 880.0, 880.0, 880.0, 0.04499640028797696, 0.02892834979451644, 0.02885511346592273], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 256.2142857142857, 125, 390, 255.5, 389.5, 390.0, 390.0, 0.06809901596921925, 0.09128004261052713, 0.034752539120452564], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a23808b7-7bfa-4736-8d55-98a8232f152b", 1, 0, 0.0, 469.0, 469, 469, 469.0, 469.0, 469.0, 469.0, 2.1321961620469083, 0.3852112206823028, 1.4700493070362475], "isController": false}, {"data": ["login", 24, 0, 0.0, 2468.7499999999995, 1373, 3971, 2329.5, 3741.0, 3936.0, 3971.0, 0.10492583055352747, 47.21261474213384, 0.22355657305679547], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e2323003-9677-447c-ac76-522b6d84313a", 3, 0, 0.0, 365.3333333333333, 240, 597, 259.0, 597.0, 597.0, 597.0, 0.043100971208551234, 0.02731692413510718, 0.0276396202086087], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/09b5efa2-db80-4a7a-898c-de89eb04e9dd", 3, 0, 0.0, 390.0, 281, 595, 294.0, 595.0, 595.0, 595.0, 0.016893604081494745, 0.023289197032920005, 0.010833463554864795], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 131.55555555555557, 128, 138, 131.0, 135.3, 138.0, 138.0, 0.09176229487303666, 0.07428802973608145, 0.032618628255649755], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5f1b46ca-b3be-463c-ac3b-4bb4752c9002", 3, 0, 0.0, 418.66666666666663, 250, 753, 253.0, 753.0, 753.0, 753.0, 0.053484516232550676, 0.03438539048153893, 0.034298338860066675], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 1067.2857142857142, 256, 1622, 1206.0, 1566.0, 1622.0, 1622.0, 0.0679687537928992, 58.111710439757836, 0.14044157539434013], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e047bbc2-4214-4630-97b9-d555702c8759", 3, 0, 0.0, 410.6666666666667, 325, 575, 332.0, 575.0, 575.0, 575.0, 0.053417852246220685, 0.03465552718968679, 0.03425558884279126], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=43d4fd6b-5351-4209-bbf1-2388851ed724", 1, 0, 0.0, 1028.0, 1028, 1028, 1028.0, 1028.0, 1028.0, 1028.0, 0.9727626459143969, 0.17574325145914396, 0.6706742461089494], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=59264793-8b27-4c3c-bd91-745ee91a6bae", 1, 0, 0.0, 498.0, 498, 498, 498.0, 498.0, 498.0, 498.0, 2.008032128514056, 0.3627792419678715, 1.3844440261044177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 561.6875, 255, 1533, 512.0, 1360.8000000000002, 1533.0, 1533.0, 0.08552719497527729, 19.29274584892423, 0.18824961579580382], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 4, 30.76923076923077, 878.1538461538461, 126, 1398, 1148.0, 1353.6, 1398.0, 1398.0, 0.11828504876983549, 97.97822844254986, 0.20876706887374435], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d9d2157d-afab-4f96-be88-c5a1e1025609", 3, 0, 0.0, 327.0, 243, 486, 252.0, 486.0, 486.0, 486.0, 0.03824628054921659, 0.031884350418796774, 0.024526423399074442], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e61b5e04-a195-4527-b2dd-d8babc495eb6", 3, 0, 0.0, 456.3333333333333, 295, 610, 464.0, 610.0, 610.0, 610.0, 0.03987823844528041, 0.025637864885881774, 0.02557295889882891], "isController": false}, {"data": ["register", 25, 9, 36.0, 868.44, 270, 2032, 843.0, 1378.2, 1847.1999999999996, 2032.0, 0.10488644992930654, 0.03267868455609957, 0.04732181627669885], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e61b5e04-a195-4527-b2dd-d8babc495eb6", 1, 0, 0.0, 701.0, 701, 701, 701.0, 701.0, 701.0, 701.0, 1.4265335235378032, 0.2577233416547789, 0.9835279957203995], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 302.7777777777778, 255, 534, 259.0, 516.9, 534.0, 534.0, 0.0954912227651075, 0.14799274465647033, 0.21476199807426036], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 12, 0, 0.0, 154.0, 127, 386, 131.5, 313.40000000000026, 386.0, 386.0, 0.05767400728614958, 0.04477620682860246, 0.020501307277498486], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 358.2222222222223, 255, 517, 263.0, 517.0, 517.0, 517.0, 0.0975863639320799, 0.15123980425801833, 0.21947401966365235], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=74295e69-d068-4fd6-8e1a-a8082a7e3bd8", 1, 0, 0.0, 566.0, 566, 566, 566.0, 566.0, 566.0, 566.0, 1.7667844522968197, 0.31919445671378094, 1.2181150618374559], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 206.4, 127, 394, 129.0, 393.1, 394.0, 394.0, 0.05009894541719897, 0.03723173580321135, 0.02514732221136745], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 152.60000000000002, 125, 383, 127.0, 357.7000000000001, 383.0, 383.0, 0.050099447403095146, 0.013405516199656317, 0.028572341097077698], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 203.6, 126, 387, 128.0, 386.6, 387.0, 387.0, 0.050099447403095146, 0.013503366682865487, 0.02945299544596023], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 255.7, 127, 385, 254.0, 385.0, 385.0, 385.0, 0.05003652666446506, 0.013486407577531598, 0.029464868729172294], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 128.5, 127, 130, 128.5, 130.0, 130.0, 130.0, 0.08495454931611589, 0.025054954974088862, 0.05251584933310678], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1309.3750000000002, 999, 2656, 1123.5, 1809.4000000000003, 2027.1, 2656.0, 0.2510602813668439, 300.35537919068923, 0.4957459852771078], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, 36.0, 868.44, 270, 2032, 843.0, 1378.2, 1847.1999999999996, 2032.0, 0.10882055925061809, 0.033904405491520705, 0.04909677575564997], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 10, 0, 0.0, 180.2, 126, 392, 128.0, 391.6, 392.0, 392.0, 0.05283457494584456, 0.014240569028372166, 0.03111254755111745], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 10, 0, 0.0, 179.9, 127, 395, 128.0, 393.8, 395.0, 395.0, 0.052834854096550414, 0.014240644268210853, 0.031061115396604833], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 12, 0, 0.0, 149.33333333333334, 127, 385, 128.0, 308.5000000000003, 385.0, 385.0, 0.056826253729222904, 0.015316451200454611, 0.03340762182128144], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 12, 0, 0.0, 149.16666666666669, 125, 389, 127.5, 311.3000000000003, 389.0, 389.0, 0.05689576695493855, 0.01533518718707328, 0.0335040502674101], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 12, 0, 0.0, 128.91666666666669, 128, 132, 128.5, 131.4, 132.0, 132.0, 0.05689549719552612, 0.04228268883378455, 0.02855887261572307], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 10, 0, 0.0, 128.0, 126, 130, 128.0, 130.0, 130.0, 130.0, 0.05283429579808845, 0.014137301805347889, 0.030132059322347325], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 12, 0, 0.0, 127.83333333333333, 126, 130, 128.0, 129.7, 130.0, 130.0, 0.05689549719552612, 0.015223990460521636, 0.03244821324432349], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 10, 0, 0.0, 129.1, 127, 131, 129.0, 130.9, 131.0, 131.0, 0.05283429579808845, 0.0392645499046341, 0.026520339883024872], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fbc16b44-c43e-4014-9bad-8b6c6b2f235e", 1, 0, 0.0, 1456.0, 1456, 1456, 1456.0, 1456.0, 1456.0, 1456.0, 0.6868131868131868, 0.12408246050824176, 0.47352549793956045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 10, 0, 0.0, 131.1, 130, 133, 131.0, 132.9, 133.0, 133.0, 0.05219342884730812, 0.04108193715911167, 0.01855313291056656], "isController": false}, {"data": ["deleteAccount", 16, 2, 12.5, 591.75, 126, 1238, 562.0, 987.4000000000003, 1238.0, 1238.0, 0.09158347834050737, 0.0175408297749336, 0.06232640280130964], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1355.0416666666667, 817, 2476, 1289.0, 2251.0, 2422.5, 2476.0, 0.10691613765452723, 0.0553374540594721, 0.049177246909455394], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/98b41189-bbee-4c34-ac24-f78b13ea8327", 3, 0, 0.0, 405.33333333333337, 231, 735, 250.0, 735.0, 735.0, 735.0, 0.022173112883317688, 0.026207868775822436, 0.014219086061242137], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 10, 0, 0.0, 311.0, 256, 523, 259.5, 522.6, 523.0, 523.0, 0.05279803168937862, 0.08182663700297252, 0.11874401072328022], "isController": false}, {"data": ["addBook", 56, 11, 19.642857142857142, 1264.5, 643, 3264, 1018.5, 2091.5000000000005, 2365.2999999999984, 3264.0, 0.2725697486517532, 82.61569403224354, 0.9905940621166988], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 248.44642857142856, 126, 523, 130.5, 516.2, 520.3, 523.0, 0.2523454609360214, 0.18753407790264873, 0.12198340152669003], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d097fade-2db7-4890-b0bf-62eaa95c0f00", 1, 0, 0.0, 1066.0, 1066, 1066, 1066.0, 1066.0, 1066.0, 1066.0, 0.9380863039399625, 0.16947848264540336, 0.6467665337711069], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 853.5178571428573, 624, 1743, 761.5, 1129.9, 1184.4499999999998, 1743.0, 0.25169331169969394, 74.00619064420005, 0.12658403859896716], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 199.41071428571422, 125, 533, 131.0, 389.3, 408.99999999999983, 533.0, 0.2525218363748687, 0.4468452807727168, 0.12280847120574667], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 1026.6071428571431, 869, 2143, 905.0, 1297.7000000000005, 1645.4499999999998, 2143.0, 0.2516752131374462, 226.45779917890962, 0.12632915971938213], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 145.05555555555554, 129, 384, 131.0, 161.70000000000036, 384.0, 384.0, 0.09765095209678294, 0.07295212729886616, 0.03471186187815331], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 168, 11, 6.5476190476190474, 222.04166666666677, 127, 2490, 132.0, 382.29999999999995, 517.2499999999994, 2469.3, 0.7014086623969806, 1.5691629582640971, 0.33472171193814243], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 131.3, 130, 134, 131.0, 133.9, 134.0, 134.0, 0.04794760285959503, 0.03713129791763561, 0.01704387445399667], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 130.5, 128, 133, 130.0, 133.0, 133.0, 133.0, 0.08388382090804236, 0.06807368669392891, 0.02981807696340568], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 463.5, 258, 778, 383.5, 777.5, 778.0, 778.0, 0.050004000320025596, 0.07749643408972717, 0.11246016868849508], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/59264793-8b27-4c3c-bd91-745ee91a6bae", 3, 0, 0.0, 342.3333333333333, 241, 541, 245.0, 541.0, 541.0, 541.0, 0.018304737266004442, 0.025234558047372662, 0.01173838945769165], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6d7731ad-2d05-44ac-b05e-740e5f4eb577", 1, 0, 0.0, 511.0, 511, 511, 511.0, 511.0, 511.0, 511.0, 1.9569471624266144, 0.35355002446183953, 1.349223336594912], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=98b41189-bbee-4c34-ac24-f78b13ea8327", 1, 0, 0.0, 895.0, 895, 895, 895.0, 895.0, 895.0, 895.0, 1.1173184357541899, 0.2018592877094972, 0.770338687150838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 12, 0, 0.0, 301.1666666666667, 255, 519, 258.0, 518.1, 519.0, 519.0, 0.05679156077406897, 0.08801582709809322, 0.12772555123308676], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a23808b7-7bfa-4736-8d55-98a8232f152b", 3, 0, 0.0, 459.33333333333337, 226, 838, 314.0, 838.0, 838.0, 838.0, 0.02324068048712466, 0.027469697541910695, 0.014903691588423041], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 130.92857142857144, 128, 134, 131.0, 134.0, 134.0, 134.0, 0.07882749728326661, 0.06535600116552084, 0.028020711924911176], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/43d4fd6b-5351-4209-bbf1-2388851ed724", 3, 0, 0.0, 939.6666666666666, 239, 2117, 463.0, 2117.0, 2117.0, 2117.0, 0.04212891447830361, 0.027084832713102094, 0.027016263516360065], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 131.21428571428572, 128, 134, 131.0, 133.0, 134.0, 134.0, 0.067347194027266, 0.0522861516129653, 0.02393982287687971], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e2323003-9677-447c-ac76-522b6d84313a", 1, 0, 0.0, 807.0, 807, 807, 807.0, 807.0, 807.0, 807.0, 1.2391573729863692, 0.22387120508054523, 0.8543409231722429], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d9d2157d-afab-4f96-be88-c5a1e1025609", 1, 0, 0.0, 719.0, 719, 719, 719.0, 719.0, 719.0, 719.0, 1.3908205841446453, 0.25127129694019473, 0.9589055980528512], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=09b5efa2-db80-4a7a-898c-de89eb04e9dd", 1, 0, 0.0, 485.0, 485, 485, 485.0, 485.0, 485.0, 485.0, 2.061855670103093, 0.3725032216494846, 1.4215528350515465], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8682b9ba-20af-4320-a110-45428b4448f2", 1, 0, 0.0, 566.0, 566, 566, 566.0, 566.0, 566.0, 566.0, 1.7667844522968197, 0.5641977694346291, 1.0542043948763251], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 129.77777777777777, 127, 141, 129.0, 136.5, 141.0, 141.0, 0.09765519037336834, 0.07257382800208331, 0.04901832798038216], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 198.7222222222222, 126, 388, 128.0, 386.2, 388.0, 388.0, 0.09765942901787168, 0.026131526905172696, 0.05569639311175494], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 170.38888888888889, 126, 388, 128.0, 383.5, 388.0, 388.0, 0.0976588991671866, 0.026322125166155768, 0.057412751268209314], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 198.38888888888889, 125, 387, 128.5, 382.5, 387.0, 387.0, 0.0976599588743062, 0.026322410790340346, 0.05750874531367837], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 32.142857142857146, 0.683371298405467], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.142857142857143, 0.15186028853454822], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.142857142857143, 0.15186028853454822], "isController": false}, {"data": ["401/Unauthorized", 15, 53.57142857142857, 1.1389521640091116], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1317, 28, "401/Unauthorized", 15, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 168, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
