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

    var data = {"OkPercent": 95.70135746606334, "KoPercent": 4.298642533936651};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7261064785118666, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/3a467259-2801-4cad-9c00-e8a7f07a1358"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5963b017-ec31-49c8-8023-71243296d7ce"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ca603e54-789a-4b99-812a-0544aeea76a9"], "isController": false}, {"data": [0.3888888888888889, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.3888888888888889, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=76c6076b-9527-438e-a356-fabc75f4e23a"], "isController": false}, {"data": [0.6578947368421053, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/b87ad0ed-ffab-4e84-a789-1dec60e87faa"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.45, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5c5c731f-ecee-4015-9742-f6dcb8bb1036"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5882352941176471, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8461538461538461, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8541666666666666, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0625, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2407c98a-1bdd-40c1-8096-8ccf8c3d4695"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5c5c731f-ecee-4015-9742-f6dcb8bb1036"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fe11dc89-80ea-4eea-9a3b-6b13c3eae5ba"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6d98d8a4-4865-4566-a272-457634e7c944"], "isController": false}, {"data": [0.53125, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7f908776-e505-425e-99dc-f9af3dd97601"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/77ab21dd-8bca-4d07-a08f-f3486838fce0"], "isController": false}, {"data": [0.84375, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.21428571428571427, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.2962962962962963, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.7647058823529411, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ca603e54-789a-4b99-812a-0544aeea76a9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6d98d8a4-4865-4566-a272-457634e7c944"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3a467259-2801-4cad-9c00-e8a7f07a1358"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b87ad0ed-ffab-4e84-a789-1dec60e87faa"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.37719298245614036, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=12cb58cc-5e3d-473b-a22c-a0ce85182b18"], "isController": false}, {"data": [0.2962962962962963, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5963b017-ec31-49c8-8023-71243296d7ce"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5588235294117647, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7f908776-e505-425e-99dc-f9af3dd97601"], "isController": false}, {"data": [0.3958333333333333, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.14814814814814814, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/76c6076b-9527-438e-a356-fabc75f4e23a"], "isController": false}, {"data": [0.9122807017543859, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/81f03489-55e6-4369-ad8e-a5314daf9412"], "isController": false}, {"data": [0.9912280701754386, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4824561403508772, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8454545454545455, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=77ab21dd-8bca-4d07-a08f-f3486838fce0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8029025e-22dd-4b27-891b-2f7919e2d5b0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/12cb58cc-5e3d-473b-a22c-a0ce85182b18"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2407c98a-1bdd-40c1-8096-8ccf8c3d4695"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/fe11dc89-80ea-4eea-9a3b-6b13c3eae5ba"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1326, 57, 4.298642533936651, 427.71040723981923, 134, 2437, 152.0, 1098.3999999999996, 1260.3999999999978, 1827.38, 5.344468314074169, 784.6092802198245, 3.9054431089711295], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 2095.6140350877195, 1644, 3069, 2063.0, 2452.2000000000003, 2558.599999999999, 3069.0, 0.23546713374533199, 283.34623357152003, 1.1577900570388149], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/3a467259-2801-4cad-9c00-e8a7f07a1358", 3, 0, 0.0, 493.0, 237, 673, 569.0, 673.0, 673.0, 673.0, 0.06525853255313131, 0.02952778653934002, 0.041848733440647365], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5963b017-ec31-49c8-8023-71243296d7ce", 3, 0, 0.0, 614.6666666666667, 240, 1340, 264.0, 1340.0, 1340.0, 1340.0, 0.022887659736791913, 0.027052438966240704, 0.01467730783902346], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ca603e54-789a-4b99-812a-0544aeea76a9", 1, 0, 0.0, 266.0, 266, 266, 266.0, 266.0, 266.0, 266.0, 3.7593984962406015, 0.679188204887218, 2.5919290413533833], "isController": false}, {"data": ["deleteBook", 18, 6, 33.333333333333336, 505.99999999999983, 141, 1443, 562.0, 902.1000000000008, 1443.0, 1443.0, 0.09126909679087715, 0.019965114923004377, 0.06057867459524691], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 18, 6, 33.333333333333336, 505.99999999999983, 141, 1443, 562.0, 902.1000000000008, 1443.0, 1443.0, 0.0899199712256092, 0.019669993705602015, 0.05968321006803944], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 195.3125, 136, 441, 143.0, 430.5, 441.0, 441.0, 0.09023336604292853, 0.041085260661636154, 0.050513942464949974], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 143.62500000000003, 137, 151, 144.0, 148.9, 151.0, 151.0, 0.09023438381195155, 0.06705895125087415, 0.04529343093685849], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 248.24999999999997, 135, 713, 142.0, 706.0, 713.0, 713.0, 0.09023591050853574, 3.337825448500674, 0.05216763576274724], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 282.9375, 136, 1276, 141.5, 1276.0, 1276.0, 1276.0, 0.09023692833495947, 10.170699805003638, 0.052080102193321334], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=76c6076b-9527-438e-a356-fabc75f4e23a", 1, 0, 0.0, 819.0, 819, 819, 819.0, 819.0, 819.0, 819.0, 1.221001221001221, 0.22059104090354092, 0.8418231074481075], "isController": false}, {"data": ["goToProfile", 19, 6, 31.57894736842105, 275.0, 140, 569, 263.0, 416.0, 569.0, 569.0, 0.0921699225287546, 0.105486619292135, 0.05955799064717839], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b87ad0ed-ffab-4e84-a789-1dec60e87faa", 3, 0, 0.0, 767.0, 338, 1241, 722.0, 1241.0, 1241.0, 1241.0, 0.0742133386107263, 0.03357960308232733, 0.047591236023154564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 173.38888888888886, 138, 416, 143.5, 406.1, 416.0, 416.0, 0.12429136658357559, 0.09236887692392678, 0.06238843986714634], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 205.94444444444446, 136, 440, 145.5, 430.1, 440.0, 440.0, 0.12428535918468804, 0.04362664246554534, 0.07030160345375204], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 10, 0, 0.0, 1000.2, 687, 2116, 978.0, 2014.8000000000004, 2116.0, 2116.0, 0.08844000672144052, 26.004298460701683, 0.050438441333321545], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 10, 0, 0.0, 1013.9000000000001, 938, 1285, 983.5, 1259.4, 1285.0, 1285.0, 0.0882083127513937, 79.36999486737881, 0.05022016243560794], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 10, 0, 0.0, 252.2, 137, 425, 147.5, 423.9, 425.0, 425.0, 0.08910908734472742, 0.1576813147154747, 0.04934067629341841], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 190.6153846153846, 137, 445, 148.0, 436.59999999999997, 445.0, 445.0, 0.06861425593117462, 0.050991649183226455, 0.034441140184202884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 163.69230769230768, 136, 410, 143.0, 306.7999999999999, 410.0, 410.0, 0.06861968857218263, 0.026289093428345213, 0.03869135985748219], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5c5c731f-ecee-4015-9742-f6dcb8bb1036", 1, 0, 0.0, 671.0, 671, 671, 671.0, 671.0, 671.0, 671.0, 1.4903129657228018, 0.2692459947839046, 1.0275009314456036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 295.0769230769231, 136, 1225, 147.0, 913.7999999999997, 1225.0, 1225.0, 0.0682275019812217, 4.739376887736894, 0.03965928563181291], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 251.84615384615384, 136, 958, 147.0, 752.7999999999998, 958.0, 958.0, 0.06832324251597713, 1.5623296024901194, 0.039781659610977974], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 10, 0, 0.0, 170.8, 137, 430, 142.0, 402.0000000000001, 430.0, 430.0, 0.08910670527957229, 0.06622090109155715, 0.05003550345288483], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 846.5, 141, 1476, 995.5, 1431.9, 1476.0, 1476.0, 0.076099157201834, 42.8040387992742, 0.040650624013089054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 234.0, 135, 961, 144.5, 482.2000000000007, 961.0, 961.0, 0.12428278476293059, 6.244407544396573, 0.07247132002126618], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 635.875, 140, 1036, 708.5, 1012.9, 1036.0, 1036.0, 0.076099157201834, 13.992491004841808, 0.04072493959629397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 235.83333333333334, 136, 999, 144.5, 497.7000000000008, 999.0, 999.0, 0.12428450103225183, 2.0618469669403225, 0.07259369238895524], "isController": false}, {"data": ["deleteBooks", 17, 5, 29.41176470588235, 378.17647058823536, 141, 973, 266.0, 849.7999999999998, 973.0, 973.0, 0.09077899053762523, 0.019451150890702096, 0.060684461907533585], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 488.3076923076923, 277, 1363, 299.0, 1174.9999999999998, 1363.0, 1363.0, 0.06817311776643889, 6.371277682218878, 0.1519811911023593], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 535.6666666666666, 154, 2363, 407.0, 1088.0, 2072.5, 2363.0, 0.11918773558200861, 0.07321199773543302, 0.053890548412568344], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 141.875, 135, 149, 142.0, 149.0, 149.0, 149.0, 0.07609988109393578, 0.056554696789536264, 0.03819857312722949], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 264.93749999999994, 134, 575, 146.0, 561.7, 575.0, 575.0, 0.076099157201834, 0.09179832415387248, 0.03940583799440671], "isController": false}, {"data": ["login", 24, 0, 0.0, 2540.625, 1417, 5001, 2668.5, 3665.0, 4686.75, 5001.0, 0.12157808352414338, 60.76427695550749, 0.26743616517395796], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 177.2222222222222, 139, 422, 149.5, 412.1, 422.0, 422.0, 0.1218851570964247, 0.09867460471966413, 0.04332636443661972], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2407c98a-1bdd-40c1-8096-8ccf8c3d4695", 3, 0, 0.0, 384.0, 257, 468, 427.0, 468.0, 468.0, 468.0, 0.017356089094590684, 0.02392676995950246, 0.011130044113393116], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5c5c731f-ecee-4015-9742-f6dcb8bb1036", 3, 0, 0.0, 322.0, 244, 474, 248.0, 474.0, 474.0, 474.0, 0.04613823013749193, 0.029662436367690934, 0.029587341592076526], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fe11dc89-80ea-4eea-9a3b-6b13c3eae5ba", 1, 0, 0.0, 555.0, 555, 555, 555.0, 555.0, 555.0, 555.0, 1.8018018018018018, 0.3255208333333333, 1.2422578828828827], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6d98d8a4-4865-4566-a272-457634e7c944", 3, 0, 0.0, 534.6666666666666, 396, 807, 401.0, 807.0, 807.0, 807.0, 0.08692628650904033, 0.03933188093996291, 0.055743744929299954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 996.0625, 278, 1614, 1159.0, 1569.2, 1614.0, 1614.0, 0.07604779603981103, 56.906448808544916, 0.15887231218570871], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7f908776-e505-425e-99dc-f9af3dd97601", 1, 0, 0.0, 482.0, 482, 482, 482.0, 482.0, 482.0, 482.0, 2.074688796680498, 0.3748217064315353, 1.4304006742738589], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/77ab21dd-8bca-4d07-a08f-f3486838fce0", 3, 0, 0.0, 327.3333333333333, 261, 458, 263.0, 458.0, 458.0, 458.0, 0.07754342431761786, 0.03508638014371381, 0.049726740203680724], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 483.93749999999994, 279, 1423, 294.5, 1419.5, 1423.0, 1423.0, 0.09015913086597846, 13.604971025813686, 0.19988649106297615], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 21, 11, 52.38095238095238, 716.4285714285713, 139, 2254, 416.0, 1428.6, 2171.5999999999985, 2254.0, 0.13271651751858032, 75.6257894855339, 0.1884594298245614], "isController": false}, {"data": ["register", 27, 11, 40.74074074074074, 709.1851851851854, 150, 1227, 672.0, 1150.2, 1220.6, 1227.0, 0.10726800314652808, 0.03324190722509595, 0.04839630610712498], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 445.5, 283, 1416, 297.0, 876.9000000000009, 1416.0, 1416.0, 0.1241627635872002, 8.43406154291203, 0.27748006497851296], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 148.35714285714286, 144, 155, 148.0, 153.5, 155.0, 155.0, 0.08381226053639847, 0.06506908899066093, 0.029792639487547894], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 445.3529411764706, 283, 859, 297.0, 696.5999999999999, 859.0, 859.0, 0.09790483649892304, 0.15173337453495203, 0.22019027193068336], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ca603e54-789a-4b99-812a-0544aeea76a9", 3, 0, 0.0, 372.3333333333333, 241, 464, 412.0, 464.0, 464.0, 464.0, 0.08733624454148471, 0.040540847889374086, 0.05600664119359534], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 148.1111111111111, 135, 174, 149.0, 174.0, 174.0, 174.0, 0.04322330600659876, 0.032122007686544586, 0.021696073522843518], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 176.66666666666669, 138, 443, 146.0, 443.0, 443.0, 443.0, 0.04322392876696539, 0.011565777814598163, 0.024651146874909952], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6d98d8a4-4865-4566-a272-457634e7c944", 1, 0, 0.0, 234.0, 234, 234, 234.0, 234.0, 234.0, 234.0, 4.273504273504274, 0.7720686431623931, 2.946380876068376], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 143.22222222222223, 138, 148, 143.0, 148.0, 148.0, 148.0, 0.043225174341536506, 0.011650535271742264, 0.025411674759379863], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3a467259-2801-4cad-9c00-e8a7f07a1358", 1, 0, 0.0, 280.0, 280, 280, 280.0, 280.0, 280.0, 280.0, 3.571428571428571, 0.6452287946428571, 2.462332589285714], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 170.44444444444446, 134, 427, 140.0, 427.0, 427.0, 427.0, 0.04322662760260321, 0.011650926971014145, 0.025454742621454814], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b87ad0ed-ffab-4e84-a789-1dec60e87faa", 1, 0, 0.0, 246.0, 246, 246, 246.0, 246.0, 246.0, 246.0, 4.065040650406504, 0.7344067581300813, 2.802654979674797], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, 100.0, 144.8, 141, 150, 146.0, 150.0, 150.0, 150.0, 0.054538116689754466, 0.01608448363311118, 0.03371350377403767], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 1366.5263157894735, 1075, 2437, 1184.0, 1833.6000000000001, 1980.899999999999, 2437.0, 0.24468349974673112, 292.7265314450492, 0.48315433250770534], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=12cb58cc-5e3d-473b-a22c-a0ce85182b18", 1, 0, 0.0, 973.0, 973, 973, 973.0, 973.0, 973.0, 973.0, 1.027749229188078, 0.18567735097636176, 0.7085849177800617], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 27, 11, 40.74074074074074, 709.1851851851854, 150, 1227, 672.0, 1150.2, 1220.6, 1227.0, 0.11147259425627137, 0.034544892490875764, 0.050293299361716184], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 180.0, 135, 430, 144.5, 430.0, 430.0, 430.0, 0.03737863624045677, 0.010074710549185613, 0.02201105239550335], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 215.5, 136, 444, 144.5, 444.0, 444.0, 444.0, 0.037378112311882976, 0.010074569334062207, 0.021974241808353074], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 214.42857142857144, 138, 580, 142.5, 510.5, 580.0, 580.0, 0.08711777078069968, 0.02348096165573546, 0.051215720712872274], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 214.07142857142856, 138, 573, 143.5, 506.0, 573.0, 573.0, 0.08726710591109976, 0.023521212140101107, 0.05138873521913394], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5963b017-ec31-49c8-8023-71243296d7ce", 1, 0, 0.0, 458.0, 458, 458, 458.0, 458.0, 458.0, 458.0, 2.1834061135371177, 0.39446301855895194, 1.5053561681222707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 246.49999999999997, 139, 426, 142.5, 426.0, 426.0, 426.0, 0.037378985534332596, 0.01000179886367884, 0.02131770268754906], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 185.35714285714283, 143, 429, 145.0, 423.0, 429.0, 429.0, 0.08726601798926627, 0.06485296844710121, 0.043803450436018423], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 215.37499999999997, 142, 449, 147.0, 449.0, 449.0, 449.0, 0.03737881088657867, 0.027778588949889032, 0.018762410933302182], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 205.21428571428572, 142, 428, 146.0, 427.0, 428.0, 428.0, 0.08726764988218867, 0.023350914128632518, 0.04976983157343573], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 148.625, 145, 153, 148.5, 153.0, 153.0, 153.0, 0.038288137377836914, 0.03013695188138335, 0.013610236333527963], "isController": false}, {"data": ["deleteAccount", 17, 5, 29.41176470588235, 476.9411764705882, 139, 1340, 468.0, 913.5999999999997, 1340.0, 1340.0, 0.09119291055584762, 0.018806442376809104, 0.06204554415346157], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/7f908776-e505-425e-99dc-f9af3dd97601", 3, 0, 0.0, 327.3333333333333, 241, 452, 289.0, 452.0, 452.0, 452.0, 0.07017051434987019, 0.045935190220569314, 0.044998669683998786], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1218.5, 801, 2104, 1078.0, 1965.0, 2078.5, 2104.0, 0.12169089498582808, 0.0629845452563368, 0.055973058142895535], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 469.74999999999994, 286, 894, 295.5, 894.0, 894.0, 894.0, 0.037353155407803075, 0.05789009534392918, 0.08400812197672898], "isController": false}, {"data": ["addBook", 54, 24, 44.44444444444444, 1238.3518518518515, 694, 2346, 1032.0, 2071.5, 2183.75, 2346.0, 0.2587210555819068, 81.38245417582971, 0.9362262329974751], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/76c6076b-9527-438e-a356-fabc75f4e23a", 3, 0, 0.0, 343.3333333333333, 239, 475, 316.0, 475.0, 475.0, 475.0, 0.0507725895713101, 0.03264188294379474, 0.03255924526545602], "isController": false}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 266.17543859649106, 136, 874, 149.0, 569.0, 579.8, 874.0, 0.24603537729740926, 0.18284465051106297, 0.11893311695529062], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 855.6842105263158, 671, 1189, 741.0, 1113.4, 1142.4999999999998, 1189.0, 0.24624689491305754, 72.40476327087158, 0.12384487390646938], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/81f03489-55e6-4369-ad8e-a5314daf9412", 1, 0, 0.0, 241.0, 241, 241, 241.0, 241.0, 241.0, 241.0, 4.149377593360996, 1.3250453838174274, 2.4758493257261414], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 209.61403508771934, 135, 509, 144.0, 430.2, 441.1, 509.0, 0.24654619064508593, 0.43627118891493727, 0.11990234662231719], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 1088.0526315789473, 929, 1572, 1019.0, 1328.6, 1413.6999999999994, 1572.0, 0.24564200909306383, 221.02911157453298, 0.12330077409554183], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 163.88235294117644, 141, 430, 148.0, 210.7999999999998, 430.0, 430.0, 0.10285762689303411, 0.0768418794659874, 0.036562672059633226], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 24, 14.545454545454545, 187.38787878787883, 136, 634, 149.0, 312.00000000000017, 412.49999999999994, 620.8000000000001, 0.6928813787079652, 1.6698293595886384, 0.32589537858618606], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 213.44444444444446, 146, 449, 152.0, 449.0, 449.0, 449.0, 0.04372158097236796, 0.03385860713973417, 0.015541655736271422], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 165.68749999999997, 141, 450, 146.5, 242.1000000000002, 450.0, 450.0, 0.09037097284352266, 0.07333816253219466, 0.03212405675297095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 328.4444444444444, 282, 587, 298.0, 587.0, 587.0, 587.0, 0.043192605425951075, 0.06694010235447691, 0.09714118192965364], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 464.92857142857144, 287, 1009, 299.5, 932.5, 1009.0, 1009.0, 0.0870354482947269, 0.1348879457458316, 0.1957447631081602], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=77ab21dd-8bca-4d07-a08f-f3486838fce0", 1, 0, 0.0, 244.0, 244, 244, 244.0, 244.0, 244.0, 244.0, 4.0983606557377055, 0.7404264856557378, 2.82562756147541], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 168.69230769230768, 139, 420, 150.0, 312.7999999999999, 420.0, 420.0, 0.06618201071130389, 0.05487160849013379, 0.023525636620033805], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8029025e-22dd-4b27-891b-2f7919e2d5b0", 2, 0, 0.0, 285.5, 277, 294, 285.5, 294.0, 294.0, 294.0, 0.020228992191609015, 0.028802608022818303, 0.01257397805660072], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 166.375, 139, 419, 149.0, 253.10000000000016, 419.0, 419.0, 0.07755620401159465, 0.06021209198165796, 0.02756880689474654], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/12cb58cc-5e3d-473b-a22c-a0ce85182b18", 3, 0, 0.0, 328.3333333333333, 236, 477, 272.0, 477.0, 477.0, 477.0, 0.06453278265358803, 0.029199403609533645, 0.041383327417828256], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2407c98a-1bdd-40c1-8096-8ccf8c3d4695", 1, 0, 0.0, 477.0, 477, 477, 477.0, 477.0, 477.0, 477.0, 2.0964360587002098, 0.3787506551362684, 1.445394392033543], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fe11dc89-80ea-4eea-9a3b-6b13c3eae5ba", 3, 0, 0.0, 636.3333333333334, 278, 1048, 583.0, 1048.0, 1048.0, 1048.0, 0.04374006735970374, 0.02812064877454911, 0.028049457258664177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 166.47058823529412, 139, 418, 147.0, 266.79999999999984, 418.0, 418.0, 0.09814505839630976, 0.07293788031210129, 0.04926421876533517], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 207.2941176470588, 137, 427, 144.0, 420.6, 427.0, 427.0, 0.09798948630452826, 0.026219843015078854, 0.05588462890805128], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 226.29411764705884, 138, 440, 146.0, 428.0, 440.0, 440.0, 0.09814279198923893, 0.026452549403349554, 0.05769722732179867], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 242.52941176470588, 138, 444, 143.0, 434.4, 444.0, 444.0, 0.09798666228608646, 0.026410467569296745, 0.05770113023292006], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 11, 19.29824561403509, 0.8295625942684767], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 6, 10.526315789473685, 0.45248868778280543], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 5, 8.771929824561404, 0.3770739064856712], "isController": false}, {"data": ["401/Unauthorized", 35, 61.40350877192982, 2.6395173453996983], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1326, 57, "401/Unauthorized", 35, "406/Not Acceptable", 11, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 5, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 18, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 21, 11, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 27, 11, "406/Not Acceptable", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 24, "401/Unauthorized", 24, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
